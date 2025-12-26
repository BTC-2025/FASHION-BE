// controllers/complaintController.js
const Complaint = require("../models/Complaint");
const User = require("../models/User")
const Order = require("../models/Order")
const OrderItem = require("../models/OrderItem")
const createComplaint = async (req, res) => {
  try {
    const { orderId, orderItemId, userId, reason } = req.body;

    if (!orderId || !orderItemId || !userId || !reason)
      return res.status(400).json({ error: "Missing required fields" });

    // Create complaint with type null (admin will assign later)
    const complaint = await Complaint.create({
      orderId,
      orderItemId,
      userId,
      reason,
      type: null, 
    });

    res.status(201).json({ message: "Complaint submitted", complaint });
  } catch (err) {
    console.error("❌ Error creating complaint:", err);
    res.status(500).json({ error: "Server error" });
  }
};

const complaintbyUserId = async (req,res) =>{
    try{
        const {userId} = req.params
        const complaints = await Complaint.findAll({where:{userId}},
            {include:[User,Order,OrderItem]}
        )
        if(!complaints){
            return res.status(404).json({error:"No complaints found"})
        }

        return res.status(200).json({complaints})
    }catch(err){
        console.error("error fetching complaints")
        return res.status(500).json({error:"server error"})
    }
}

module.exports = { createComplaint , complaintbyUserId};