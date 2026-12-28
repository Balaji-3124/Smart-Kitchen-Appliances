from rest_framework import serializers

from .models import Category, Brand, Product, ProductImage


class CategorySerializer(serializers.ModelSerializer):
    image = serializers.ImageField(read_only=True)

    class Meta:
        model = Category
        fields = [
            "id", "name", "slug", "description", "image",
            "background_color", "display_order", "is_active",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class BrandSerializer(serializers.ModelSerializer):
    logo = serializers.ImageField(read_only=True)

    class Meta:
        model = Brand
        fields = [
            "id", "name", "slug", "logo", "website_url",
            "description", "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class ProductImageSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(read_only=True)

    class Meta:
        model = ProductImage
        fields = ["id", "image", "alt_text", "display_order"]
        read_only_fields = ["id"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    brand_name = serializers.CharField(source="brand.name", read_only=True)
    brand_slug = serializers.CharField(source="brand.slug", read_only=True)
    main_image = serializers.ImageField(read_only=True)
    gallery = ProductImageSerializer(many=True, read_only=True)

    average_rating = serializers.DecimalField(
        max_digits=4, decimal_places=2, read_only=True, allow_null=True
    )
    review_count = serializers.IntegerField(read_only=True, default=0)
    views_30d = serializers.IntegerField(read_only=True, default=0)
    clicks_30d = serializers.IntegerField(read_only=True, default=0)
    popularity_score = serializers.FloatField(read_only=True, default=0)

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "asin",
            "category",
            "category_name",
            "category_slug",
            "brand",
            "brand_name",
            "brand_slug",
            "short_description",
            "description",
            "main_image",
            "main_image_alt_text",
            "gallery",
            "average_rating",
            "review_count",
            "specifications",
            "pros",
            "cons",
            "affiliate_url",
            "is_featured",
            "is_best_seller",
            "is_on_offer",
            "view_count",
            "click_count",
            "views_30d",
            "clicks_30d",
            "popularity_score",
            "status",
            "published_at",
            "seo_title",
            "seo_description",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "view_count",
            "click_count",
            "published_at",
            "created_at",
            "updated_at",
            "average_rating",
            "review_count",
            "views_30d",
            "clicks_30d",
            "popularity_score",
        ]
