import { 
  MedusaRequest, 
  MedusaResponse,
} from "@medusajs/framework/http"
import ReviewService from "../../../../../modules/review/service"

export const GET = async (
  req: MedusaRequest,
  res: MedusaResponse
) => {
  const { id } = req.params
  const reviewService: ReviewService = req.scope.resolve("review")

  try {
    const reviews = await reviewService.listReviews({
        product_id: id
    })

    return res.status(200).json({ reviews })
  } catch (error) {
    console.error("Error fetching reviews:", error)
    return res.status(500).json({ message: "Failed to fetch reviews" })
  }
}

export const POST = async (
  req: MedusaRequest,
  res: MedusaResponse
) => {
  const { id } = req.params
  const { rating, comment, customer_name, customer_id } = req.body as {
    rating: number
    comment: string
    customer_name: string
    customer_id?: string
  }

  if (!rating || !comment || !customer_name) {
    return res.status(400).json({ message: "Rating, comment, and name are required" })
  }

  const reviewService: ReviewService = req.scope.resolve("review")

  try {
    const review = await reviewService.createReviews({
      product_id: id,
      customer_id,
      customer_name,
      rating,
      comment,
    })

    return res.status(201).json({ review })
  } catch (error) {
    console.error("Error creating review:", error)
    return res.status(500).json({ message: "Failed to create review" })
  }
}
