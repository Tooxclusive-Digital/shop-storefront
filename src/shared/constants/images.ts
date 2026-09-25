// The single "no image" fallback for anywhere a product/variant photo is
// missing — cards, galleries, quote sheets, linked-product rails. Was
// previously split between a hardcoded S3 URL and a local /placeholder.png
// that didn't actually exist in public/ (a silent broken-image icon).
export const PRODUCT_IMAGE_PLACEHOLDER = "/product-placeholder.svg";

// Same idea, for a category/collection with no image — previously a
// third-party https://placehold.co/... URL (an external dependency for
// something this simple, and a different look per call site depending on
// the size/text query params used).
export const CATEGORY_IMAGE_PLACEHOLDER = "/category-placeholder.svg";
