const Order = require("../models/Order");
const OrderItem = require("../models/OrderItem");


const ReturnRequest = require("../models/ReturnRequest");

const requestReturn = async (req, res) => {
  try {
    const userId = req.user.id;
    const { orderId, orderItemId, reason } = req.body;

    // Validate ownership
    const order = await Order.findOne({ where: { id: orderId, userId } });
    if (!order) return res.status(404).json({ error: "Order not found or not yours" });

    const item = await OrderItem.findOne({ where: { id: orderItemId, orderId } });
    if (!item) return res.status(404).json({ error: "Order item not found" });

    // Check if already requested
    const existing = await ReturnRequest.findOne({ where: { orderItemId } });
    if (existing)
      return res.status(400).json({ error: "Return already requested for this item" });

    const request = await ReturnRequest.create({
      orderId,
      orderItemId,
      userId,
      reason,
      status: "pending",
    });

    res.status(201).json({
      message: "Return request submitted successfully",
      request,
    });
  } catch (err) {
    console.error("❌ Error in requestReturn:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const getReturnByUserId = async(req,res) =>{
    try{
        const {userId} = req.params
        if(!userId) {
            return res.status(400).json({error:"User Id is required"})
        }
      

        const returnReq = await ReturnRequest.findAll({where:{userId},include:[OrderItem,Order]})
      
        if(!returnReq){
            return res.status(404).json({error:"Return request not found"})
        }

        res.status(200).json(returnReq)
    }catch(err){
        console.error("error in getting return by id")
        return res.status(500).json({error:"Server error"})
    }
}

const getReturnById = async(req,res) =>{
    try{
        const {requestId} = req.params
        console.log(requestId)
        if(!requestId) {
            return res.status(400).json({error:"Request Id is required"})
        }

        const returnReq = await ReturnRequest.findByPk(requestId,{include:[OrderItem,Order]})
        if(!returnReq){
            return res.status(404).json({error:"Return request not found"})
        }

        res.status(200).json(returnReq)
    }catch(err){
        console.error("error in getting return by id")
        return res.status(500).json({error:"Server error"})
    }
}

module.exports = {requestReturn, getReturnByUserId, getReturnById}