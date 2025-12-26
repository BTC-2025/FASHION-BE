const Address = require('../models/Address')
const User = require('../models/User')

const addAddress = async(req,res) =>{
    try{
        const {name,mobile,pincode,street,city,state} = req.body
        const userId = req.user.id
        if(!name || !mobile || !pincode || !street || !city || !state){
            return res.status(400).json({error:"All fields are required"})
        }
        else{
                    // console.log(name,mobile,pincode,state,street,city)
            const address = await Address.create({
                name,
                mobile,
                pincode,
                street,
                city,
                state,
                userId
            })
            res.status(200).json({message:"Address added successfully",address})
        }
    }catch(err){
        res.status(500).json({error:"Server error"})
    }
}

const getUserAddresses = async(req,res) =>{
    try{
        const userId = req.user.id
        const addresses = await Address.findAll({where:{userId}})
        res.status(200).json({addresses})
    }catch(err){
        res.status(500).json({error:"Server error"})
    }
}

const updateAddress = async(req,res) =>{
    try{
        const addressId = req.params.id
        const {name,mobile,pincode,street,city,state} = req.body
        const address = await Address.findOne({where:{id:addressId}})
        if(!address){
            return res.status(404).json({error:"Address Not Found"})
        }
        else{
            address.name = name || address.name
            address.mobile = mobile || address.mobile
            address.pincode = pincode || address.pincode
            address.street = street || address.street
            address.city = city || address.city
            address.state = state || address.state
            await address.save()
            res.status(200).json({message:"Address updated successfully",address})
        }
    }catch(err){
        res.status(500).json({error:"server error",err})
    }
}

const deleteAddress = async(req,res) =>{
    try{
        const userId = req.user.id
        const addressId = req.params.id
        const address = await Address.findOne({where:{id:addressId}})
        if(!address){
            return res.status(404).json({error:"Address Not Found"})
        }
        else{
            Address.destroy({where:{id:addressId}})
            res.status(200).json({message:"Address Deleted successfully"})
        }
    }catch(err){
        res.status(500).json({error:"server error"})
    }
}
module.exports = {addAddress, getUserAddresses, updateAddress,deleteAddress}