export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-teal-800">Refund Policy</h1>

        <div className="prose max-w-none">
          <p className="text-gray-700 mb-6">Last updated: {new Date().toLocaleDateString()}</p>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Return & Exchange Policy</h2>
          <p className="text-gray-700 mb-6">
            At AUD'S SCENTS, we want you to be completely satisfied with your purchase. Due to the nature of our
            products (fragrances and perfumes), we have specific policies in place.
          </p>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Eligibility for Returns</h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Items must be unopened and in original packaging</li>
            <li>Returns must be initiated within 7 days of delivery</li>
            <li>Products must be in resaleable condition</li>
            <li>Original receipt or proof of purchase required</li>
          </ul>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Non-Returnable Items</h2>
          <ul className="list-disc list-inside text-gray-700 mb-6 space-y-2">
            <li>Opened or used fragrance products</li>
            <li>Items damaged by misuse</li>
            <li>Products without original packaging</li>
          </ul>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Refund Process</h2>
          <ol className="list-decimal list-inside text-gray-700 mb-6 space-y-2">
            <li>Contact our customer service team</li>
            <li>Provide order details and reason for return</li>
            <li>Receive return authorization and instructions</li>
            <li>Ship the item back to us (customer pays return shipping)</li>
            <li>Refund processed within 5-7 business days after receipt</li>
          </ol>

          <h2 className="text-2xl font-bold text-teal-800 mb-4">Contact Information</h2>
          <div className="text-gray-700">
            <p>For returns and refunds, please contact us:</p>
            <p>Phone: +923284459326 or +923284024573</p>
            <p>Email: audsscent@gmail.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
