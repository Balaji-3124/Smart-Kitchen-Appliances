
from django.test import TestCase
from rest_framework.test import APIClient

from .models import (
    BlogCategory,
    BlogPost,
    BuyingGuide,
    StaticPage,
    FAQ,
)


class ContentAPITestCase(TestCase):

    def setUp(self):
        self.client = APIClient()

        # Blog Category
        self.category = BlogCategory.objects.create(
            name="Kitchen Tips",
            is_active=True,
        )

        self.inactive_category = BlogCategory.objects.create(
            name="Inactive Category",
            is_active=False,
        )

        # Blog Posts
        self.published_blog = BlogPost.objects.create(
            title="Best Mixer Grinder Guide",
            category=self.category,
            excerpt="Learn about mixer grinders.",
            content="Complete mixer grinder buying information.",
            author="Admin",
            is_featured=True,
            status="published",
        )

        self.draft_blog = BlogPost.objects.create(
            title="Draft Blog",
            category=self.category,
            excerpt="Draft excerpt.",
            content="Draft content.",
            status="draft",
        )

        self.inactive_category_blog = BlogPost.objects.create(
            title="Inactive Category Blog",
            category=self.inactive_category,
            excerpt="Inactive category blog.",
            content="Blog content.",
            status="published",
        )

        # Buying Guides
        self.published_guide = BuyingGuide.objects.create(
            title="How to Choose a Mixer Grinder",
            description="Mixer grinder buying guide.",
            content="Detailed buying guide content.",
            status="published",
        )

        self.draft_guide = BuyingGuide.objects.create(
            title="Draft Buying Guide",
            description="Draft description.",
            content="Draft content.",
            status="draft",
        )

        # Static Pages
        self.published_page = StaticPage.objects.create(
            title="About Us",
            content="About our company.",
            status="published",
        )

        self.draft_page = StaticPage.objects.create(
            title="Draft Page",
            content="Draft page content.",
            status="draft",
        )

        # FAQs
        self.active_faq = FAQ.objects.create(
            question="What is Smart Kitchen Appliances?",
            answer="We help customers discover appliances.",
            category="General",
            display_order=1,
            is_active=True,
        )

        self.inactive_faq = FAQ.objects.create(
            question="Inactive FAQ",
            answer="This should not appear.",
            category="General",
            display_order=2,
            is_active=False,
        )

    # Blog Category Tests

    def test_only_active_blog_categories_are_returned(self):
        response = self.client.get("/api/blog-categories/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    # Blog Tests

    def test_only_published_blogs_are_returned(self):
        response = self.client.get("/api/blogs/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_blogs_from_inactive_categories_are_hidden(self):
        response = self.client.get("/api/blogs/")

        blog_ids = [
            blog["id"]
            for blog in response.data["results"]
        ]

        self.assertNotIn(
            self.inactive_category_blog.id,
            blog_ids,
        )

    def test_featured_blogs_api(self):
        response = self.client.get("/api/blogs/featured/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["results"][0]["id"],
            self.published_blog.id,
        )

    def test_blog_detail_api(self):
        response = self.client.get(
            f"/api/blogs/{self.published_blog.slug}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["id"],
            self.published_blog.id,
        )

    def test_draft_blog_detail_returns_404(self):
        response = self.client.get(
            f"/api/blogs/{self.draft_blog.slug}/"
        )

        self.assertEqual(response.status_code, 404)

    # Buying Guide Tests

    def test_only_published_buying_guides_are_returned(self):
        response = self.client.get("/api/buying-guides/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_buying_guide_detail_api(self):
        response = self.client.get(
            f"/api/buying-guides/{self.published_guide.slug}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["id"],
            self.published_guide.id,
        )

    def test_draft_buying_guide_returns_404(self):
        response = self.client.get(
            f"/api/buying-guides/{self.draft_guide.slug}/"
        )

        self.assertEqual(response.status_code, 404)

    # Static Page Tests

    def test_published_static_page_api(self):
        response = self.client.get(
            f"/api/pages/{self.published_page.slug}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["id"],
            self.published_page.id,
        )

    def test_draft_static_page_returns_404(self):
        response = self.client.get(
            f"/api/pages/{self.draft_page.slug}/"
        )

        self.assertEqual(response.status_code, 404)

    # FAQ Tests

    def test_only_active_faqs_are_returned(self):
        response = self.client.get("/api/faqs/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_inactive_faq_is_not_returned(self):
        response = self.client.get("/api/faqs/")

        faq_ids = [
            faq["id"]
            for faq in response.data["results"]
        ]

        self.assertNotIn(self.inactive_faq.id, faq_ids)
