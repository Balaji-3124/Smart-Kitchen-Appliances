import re
from decimal import Decimal, InvalidOperation

from django.db.models import Q

from catalog.models import Product, Category, Brand
from content.models import BlogPost, BuyingGuide, StaticPage, FAQ
from reviews.models import ProductReview
from siteconfig.models import WebsiteSettings


STOP_WORDS = {
    "the", "is", "are", "a", "an", "for", "of", "to", "in", "on", "with",
    "and", "or", "what", "which", "best", "good", "suggest", "recommend",
    "please", "show", "me", "find", "tell", "about", "compare", "comparison",
    "difference", "between", "vs", "versus", "under", "below", "less", "than",
    "within", "budget", "price", "cost", "rate", "buy", "purchase", "i",
    "want", "need", "can", "you", "give", "oda", "evlo", "enna", "ethu",
    "epdi", "eppadi", "sollu", "sollunga", "venum", "kudu", "kudunga",
    "pannu", "pannunga", "irukka", "irukku", "irukuma", "pathi", "ku",
    "la", "kulla", "varaikum", "varaikkum", "athu", "என்ன", "எது",
    "எப்படி", "ஒரு", "க்கு", "இருக்கிறது", "இருக்கு", "வேண்டும்",
    "சொல்லு", "சொல்லுங்கள்", "கொடு", "கொடுங்கள்", "பற்றி", "விலை",
    "எவ்வளவு", "ஒப்பிடு", "ஒப்பிடுங்கள்", "சிறந்த", "கீழ்", "உள்ள",
    "எனக்கு", "மற்றும்", "எது", "நல்லது",
}

WORD_NORMALIZATION = {
    "mixie": "mixer", "mixi": "mixer", "mixergrinder": "mixer",
    "mixer-grinder": "mixer", "grinders": "grinder", "mixers": "mixer",
    "refrigerators": "refrigerator", "fridges": "fridge", "fans": "fan",
    "cookers": "cooker", "ovens": "oven", "airfryers": "airfryer",
    "air-fryer": "airfryer", "கிரைண்டர்": "grinder", "மிக்ஸி": "mixer",
    "மிக்சர்": "mixer", "ஃப்ரிட்ஜ்": "fridge", "குக்கர்": "cooker",
}

COMPARISON_PATTERNS = (
    r"\bcompare\b", r"\bcomparison\b", r"\bversus\b", r"\bvs\.?\b",
    r"\bdifference\b", r"ஒப்பிடு", r"ஒப்பிடுங்கள்", r"வித்தியாசம்",
)
RECOMMENDATION_PATTERNS = (
    r"\brecommend\b", r"\bsuggest\b", r"\bsuggestion\b", r"\bbest\b",
    r"\bwhich\s+one\b", r"\bwhich\s+is\s+better\b", r"\bshould\s+i\s+buy\b",
    r"\bsuitable\b", r"பரிந்துரை", r"பரிந்துரைக்க", r"சிறந்த", r"எது\s+நல்லது",
)


def normalize_query(query):
    value = (query or "").strip().lower()
    value = re.sub(r"[^\w\s₹.-]", " ", value, flags=re.UNICODE)
    return " ".join(WORD_NORMALIZATION.get(w, w) for w in value.split())


def extract_keywords(query):
    words, result = normalize_query(query).split(), []
    for word in words:
        cleaned = word.strip(".,?!:;\"'()[]{}")
        if cleaned and cleaned not in STOP_WORDS and len(cleaned) > 1 and cleaned not in result:
            result.append(cleaned)
    return result[:15]


def detect_search_intent(query):
    normalized = normalize_query(query)
    if any(re.search(p, normalized) for p in COMPARISON_PATTERNS):
        return "comparison"
    if any(re.search(p, normalized) for p in RECOMMENDATION_PATTERNS):
        return "recommendation"
    return "general"


def extract_budget(query):
    """
    Extract budget amounts from English and Tanglish queries.

    Examples:
    My budget is 5000 rupees
    Budget 5000
    Under 5000
    5k budget
    5000 rupees kulla
    """
    if not query:
        return None

    text = str(query).lower().replace(",", "").strip()

    patterns = [
        r"(?:my\s+)?budget\s*(?:is|of|:|=)?\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k|thousand)?",
        r"(?:under|below|less than|within|upto|up to)\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*(k|thousand)?",
        r"(?:rs\.?|inr|₹)\s*(\d+(?:\.\d+)?)\s*(k|thousand)?",
        r"(\d+(?:\.\d+)?)\s*(k|thousand)\s*(?:budget)?",
        r"(\d+(?:\.\d+)?)\s*(?:rupees|rs)\s*(?:kulla|varaikum)",
    ]

    for index, pattern in enumerate(patterns):
        match = re.search(pattern, text)

        if not match:
            continue

        amount = float(match.group(1))

        # Patterns containing k/thousand multiplier.
        multiplier = (
            match.group(2)
            if len(match.groups()) >= 2
            else None
        )

        if multiplier and multiplier.lower() in ("k", "thousand"):
            amount *= 1000

        if amount > 0:
            return amount

    return None

def has_product_topic(query):
    """
    Check whether the customer mentioned an active website
    category or a published product.
    """
    normalized = normalize_query(query)

    categories = Category.objects.filter(
        is_active=True
    ).values_list("name", flat=True)

    products = Product.objects.filter(
        status=Product.Status.PUBLISHED,
        category__is_active=True,
        brand__is_active=True,
    ).values_list("name", flat=True)

    search_text = f" {normalized} "

    for name in list(categories) + list(products):
        normalized_name = normalize_query(name)
        if normalized_name and f" {normalized_name} " in search_text:
            return True

        # Also support partial category/product terms.
        name_words = normalized_name.split()
        query_words = normalized.split()

        if name_words and any(
            word in query_words for word in name_words
        ):
            return True

    return False


def build_search_query(keywords, fields):
    query = Q()
    for word in keywords:
        for field in fields:
            query |= Q(**{f"{field}__icontains": word})
    return query


def get_website_settings():
    obj = WebsiteSettings.objects.filter(pk=1).first()
    if not obj:
        return None
    names = (
        "site_name", "contact_email", "contact_phone", "address",
        "facebook_url", "instagram_url", "youtube_url", "linkedin_url",
        "twitter_url", "copyright_text", "default_seo_title",
        "default_seo_description",
    )
    return {name: getattr(obj, name, None) for name in names}


def _rank(items, keywords, fields):
    scored = []
    for item in items:
        score = 0
        for word in keywords:
            for field in fields:
                value = str(getattr(item, field, "") or "").lower()
                if word in value:
                    score += 3 if field == fields[0] else 1
        scored.append((score, item))
    return [item for score, item in sorted(scored, key=lambda pair: pair[0], reverse=True)]


def get_website_knowledge(query):
    if not isinstance(query, str) or not query.strip():
        return {}
    keywords = extract_keywords(query)
    if not keywords:
        return {}

    intent = detect_search_intent(query)
    budget = extract_budget(query)
    product_q = build_search_query(keywords, [
        "name", "short_description", "description", "brand__name", "category__name",
    ])
    base_products = Product.objects.filter(
        status=Product.Status.PUBLISHED,
        category__is_active=True,
        brand__is_active=True,
    ).select_related("category", "brand").distinct()

    # A budget is a constraint regardless of whether the user says "recommend".
    if budget is not None:
        base_products = base_products.filter(price__lte=budget)
    products_qs = base_products.filter(product_q)
    product_items = list(products_qs[:100])
    product_items = _rank(product_items, keywords, ["name", "short_description", "description"])
    products = product_items[:10]

    category_items = list(Category.objects.filter(
        build_search_query(keywords, ["name", "description"]), is_active=True
    ).distinct()[:30])
    brand_items = list(Brand.objects.filter(
        build_search_query(keywords, ["name", "description"]), is_active=True
    ).distinct()[:30])
    blog_items = list(BlogPost.objects.filter(
        build_search_query(keywords, ["title", "excerpt", "content", "category__name"]),
        status="published", category__is_active=True
    ).select_related("category").distinct()[:30])
    guide_items = list(BuyingGuide.objects.filter(
        build_search_query(keywords, ["title", "description", "content"]),
        status="published"
    ).distinct()[:30])
    page_items = list(StaticPage.objects.filter(
        build_search_query(keywords, ["title", "content"]), status="published"
    ).distinct()[:30])
    faq_items = list(FAQ.objects.filter(
        build_search_query(keywords, ["question", "answer", "category"]), is_active=True
    ).distinct()[:30])
    review_items = list(ProductReview.objects.filter(
        build_search_query(keywords, ["product__name", "title", "review"]),
        status="approved", product__status=Product.Status.PUBLISHED,
        product__category__is_active=True, product__brand__is_active=True
    ).select_related("product").distinct()[:30])

    return {
        "search_intent": intent,
        "budget_limit": str(budget) if budget is not None else None,
        "website_settings": get_website_settings(),
        "products": [{
            "name": p.name, "slug": p.slug, "brand": p.brand.name,
            "category": p.category.name, "price": str(p.price),
            "original_price": str(p.original_price) if p.original_price is not None else None,
            "short_description": p.short_description, "description": p.description,
            "specifications": p.specifications, "pros": p.pros, "cons": p.cons,
            "affiliate_url": p.affiliate_url,
        } for p in products],
        "categories": [{"name": x.name, "slug": x.slug, "description": x.description}
                       for x in category_items[:5]],
        "brands": [{"name": x.name, "description": x.description, "website_url": x.website_url}
                   for x in brand_items[:5]],
        "blogs": [{"title": x.title, "slug": x.slug, "category": x.category.name,
                   "excerpt": x.excerpt, "content": x.content} for x in blog_items[:5]],
        "buying_guides": [{"title": x.title, "slug": x.slug, "description": x.description,
                           "content": x.content} for x in guide_items[:5]],
        "pages": [{"title": x.title, "slug": x.slug, "content": x.content}
                  for x in page_items[:5]],
        "faqs": [{"question": x.question, "answer": x.answer, "category": x.category}
                 for x in faq_items[:5]],
        "reviews": [{"product": x.product.name, "reviewer_name": x.reviewer_name,
                     "rating": x.rating, "title": x.title, "review": x.review}
                    for x in review_items[:10]],
    }
