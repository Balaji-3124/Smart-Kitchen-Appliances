from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils.text import slugify
from django.db import transaction
from catalog.models import Category, Brand, Product
from content.models import BlogCategory, BlogPost, BuyingGuide, FAQ
from accounts.models import CustomerProfile
from reviews.models import ProductReview

class Command(BaseCommand):
    help = "Create demo data without replacing existing records"

    @transaction.atomic
    def handle(self, *args, **options):
        cats = {}
        for i, name in enumerate(["Mixer Grinder", "Air Fryer", "Microwave Oven", "Coffee Maker", "Electric Kettle", "Induction Cooktop", "Cookware", "Kitchen Chimney"]):
            cats[name], _ = Category.objects.get_or_create(slug=slugify(name), defaults={"name": name, "display_order": i, "description": f"Explore {name.lower()} options for your kitchen."})
        brands = {}
        for name in ["Prestige", "Philips", "Pigeon", "Havells", "Morphy Richards", "Butterfly"]:
            brands[name], _ = Brand.objects.get_or_create(slug=slugify(name), defaults={"name": name})
        rows = [
            ("Prestige 750W Mixer Grinder", "Mixer Grinder", "Prestige", 3499, "750 W", "3 jars"),
            ("Butterfly 500W Mixer Grinder", "Mixer Grinder", "Butterfly", 2299, "500 W", "3 jars"),
            ("Philips Digital Air Fryer", "Air Fryer", "Philips", 8999, "1400 W", "4.1 L"),
            ("Havells Compact Air Fryer", "Air Fryer", "Havells", 5499, "1200 W", "3 L"),
            ("Morphy Richards Solo Microwave", "Microwave Oven", "Morphy Richards", 6999, "1200 W", "20 L"),
            ("Philips Drip Coffee Maker", "Coffee Maker", "Philips", 3999, "750 W", "0.6 L"),
            ("Havells Electric Kettle", "Electric Kettle", "Havells", 1299, "1500 W", "1.5 L"),
            ("Prestige Glass Kettle", "Electric Kettle", "Prestige", 999, "1500 W", "1.2 L"),
            ("Pigeon Induction Cooktop", "Induction Cooktop", "Pigeon", 1999, "1800 W", "Portable"),
            ("Prestige Induction Cooktop", "Induction Cooktop", "Prestige", 2799, "1900 W", "Portable"),
            ("Pigeon Nonstick Fry Pan", "Cookware", "Pigeon", 899, "Nonstick", "24 cm"),
            ("Prestige Pressure Cooker", "Cookware", "Prestige", 1799, "Stainless steel", "3 L"),
            ("Butterfly Compact Mixer", "Mixer Grinder", "Butterfly", 1899, "500 W", "2 jars"),
            ("Havells Wall Chimney", "Kitchen Chimney", "Havells", 12999, "Filter type: baffle", "60 cm"),
            ("Morphy Richards Coffee Brewer", "Coffee Maker", "Morphy Richards", 4999, "800 W", "1 L"),
            ("Philips Family Air Fryer", "Air Fryer", "Philips", 11999, "2000 W", "6.2 L"),
            ("Prestige Steel Saucepan", "Cookware", "Prestige", 1199, "Steel", "2 L"),
            ("Havells Travel Kettle", "Electric Kettle", "Havells", 799, "1000 W", "0.8 L"),
        ]
        products = []
        for i, (name, cat, brand, price, power, capacity) in enumerate(rows):
            slug = "demo-" + slugify(name)
            obj, _ = Product.objects.get_or_create(slug=slug, defaults={
                "name": name, "category": cats[cat], "brand": brands[brand],
                "price": Decimal(price), "original_price": Decimal(price + 500),
                "short_description": f"Explore this {cat.lower()} for everyday kitchen use.",
                "description": f"Demo listing for {name}. Compare specifications and capacity before choosing.",
                "specifications": {"Key feature": power, "Capacity / size": capacity},
                "pros": ["Suitable for everyday use", "Simple design"],
                "cons": ["Features vary by model"],
                "is_featured": i < 6, "is_trending": i % 2 == 0,
                "status": "published", "seo_title": f"{name} - Kitchen Guide",
                "seo_description": f"Explore {name} specifications and buying tips.",
            })
            products.append(obj)
        blogcats = {}
        for name in ["Buying Tips", "Kitchen Care", "Recipes", "Appliance Comparisons"]:
            blogcats[name], _ = BlogCategory.objects.get_or_create(slug=slugify(name), defaults={"name": name, "description": f"Practical {name.lower()} for home kitchens."})
        posts = [
            ("How to Choose a Mixer Grinder", "Buying Tips", "Consider jar sizes, motor power and daily grinding needs."),
            ("Air Fryer Buying Checklist", "Buying Tips", "Choose basket capacity based on family size and check cleaning requirements."),
            ("Cleaning Your Electric Kettle", "Kitchen Care", "Unplug and cool the kettle before cleaning. Follow the manual for descaling."),
            ("Keeping Mixer Jars Fresh", "Kitchen Care", "Wash removable parts as directed and dry thoroughly."),
            ("Easy Air Fryer Potatoes", "Recipes", "Toss sliced potatoes with a little oil and cook until crisp."),
            ("Simple Filter Coffee at Home", "Recipes", "Use fresh ground coffee and follow the machine instructions."),
            ("Induction vs Electric Cooktop", "Appliance Comparisons", "Compare cookware compatibility, controls and counter space."),
            ("Choosing a Microwave for Home", "Buying Tips", "Check cavity size, available modes and available counter space."),
            ("Best Ways to Organize Cookware", "Kitchen Care", "Store pans dry and protect nonstick surfaces."),
            ("Coffee Maker vs French Press", "Appliance Comparisons", "Compare brewing time, cleaning and serving size."),
            ("Quick Breakfast Sandwich", "Recipes", "Toast bread with a filling of your choice and serve warm."),
            ("Choosing a Kitchen Chimney", "Buying Tips", "Measure the cooking area and check installation requirements."),
        ]
        for i, (title, cat, body) in enumerate(posts):
            BlogPost.objects.get_or_create(slug="demo-" + slugify(title), defaults={
                "title": title, "category": blogcats[cat], "excerpt": body,
                "content": body + "\\n\\nCheck your appliance manual and compare features before making a decision.",
                "author": "Kitchen Editorial", "status": "published", "is_featured": i < 3,
                "seo_title": title, "seo_description": body,
            })
        for cat in cats:
            title = f"{cat} Buying Guide"
            body = f"Compare {cat.lower()} options by budget, capacity, features and maintenance. Check the manufacturer's specifications and warranty before purchasing."
            BuyingGuide.objects.get_or_create(slug="demo-" + slugify(title), defaults={"title": title, "description": body, "content": body, "status": "published", "seo_title": title, "seo_description": body[:320]})
        for q, a in [("How do I compare appliances?", "Compare capacity, power, features and budget."), ("How do I choose a mixer?", "Consider jar sizes and the tasks you perform daily."), ("What size air fryer do I need?", "Choose capacity based on the number of servings.")]:
            FAQ.objects.get_or_create(question=q, defaults={"answer": a, "category": "General"})
        User = get_user_model()
        for i, name in enumerate(["Arun", "Meena", "Karthik", "Divya", "Ravi"]):
            username = f"demo_kitchen_{i+1}"
            user, created = User.objects.get_or_create(username=username, defaults={"email": f"demo{i+1}@example.com", "first_name": name})
            if created:
                user.set_unusable_password()
                user.save(update_fields=["password"])
            CustomerProfile.objects.get_or_create(user=user)
            for product in products[i*3:i*3+3]:
                ProductReview.objects.get_or_create(user=user, product=product, defaults={
                    "reviewer_name": name, "reviewer_email": user.email,
                    "rating": 4 if i % 2 else 5, "title": "Useful for daily cooking",
                    "review": "Easy to use and clean in this sample review.", "status": "approved",
                })
        self.stdout.write(self.style.SUCCESS("Demo data created. Existing records kept."))
