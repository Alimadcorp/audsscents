export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-teal-800">About AUD'S SCENTS</h1>

        <div className="prose max-w-none">
          <p className="text-lg text-gray-700 mb-6">
            Welcome to AUD's SCENTS, where fragrance meets passion. We are dedicated to bringing you the finest
            collection of perfumes and scents that define your unique personality.
          </p>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Our Mission</h2>
          <p className="text-gray-700 mb-6">
            To provide authentic, high-quality fragrances that allow individuals to express their unique identity and
            leave a lasting impression wherever they go.
          </p>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Why Choose Us?</h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>100% Authentic Products</li>
            <li>Carefully Curated Collection</li>
            <li>Fast Delivery Across Pakistan</li>
            <li>Excellent Customer Service</li>
            <li>Competitive Prices</li>
          </ul>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Contact Information</h2>
          <div className="text-gray-700">
            <p>📞 +923284459326</p>
            <p>📞 +923284024573</p>
            <p>📧 audsscent@gmail.com</p>
            <p>🌐 audsscents.xyz</p>
          </div>
        </div>
      </div>
    </div>
  )
}
