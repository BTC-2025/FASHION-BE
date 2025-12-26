const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Otp = require('../models/Otp')
const Otpgenerator = require('otp-generator')
const nodemailer = require('nodemailer')

const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required' });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const user = await User.create({ email, password, name });
    const token = jwt.sign({ userId: user.id, type: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, type: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
};

const forgotPasswordRequestOtp = async(req,res) =>{
  try{
    const {email} = req.body;
    if(!email){
      return res.status(400).json({error:"Email is required"})
    }

    const user = await User.findOne({where:{email}});
    if(!user){
      return res.status(404).json({error:"User not found with this email"})
    }

    const otp = Otpgenerator.generate(6,{
      upperCaseAlphabets:false,
      specialChars:false,
      lowerCaseAlphabets:false,
      digits:true
    })

    await Otp.destroy({where:{email}})
    await Otp.create({
      email,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 *1000)
    })

    const transporter = nodemailer.createTransport({
      service:'gmail',
      auth:{
        user:process.env.EMAIL_USER,
        pass:process.env.EMAIL_PASS
      }
    })

    await transporter.sendMail({
      from:process.env.EMAIL_USER,
      to:email,
      subject:"Your OTP for Password Rest",
      text:`Your OTP is ${otp}. It is expired in 5 minutes`
    })
    res.status(200).json({message:"OTP sent to your email"})
  }catch(err){
    console.error(err);
    res.status(500).json({error:"Server error"})
  }
}


const verifyOtp = async(req,res) =>{
  try{
    const {email,otp} = req.body;
    if(!email || !otp){
      return res.status(400).json({error:"Email and OTP are required"})
    }

    const found = await Otp.findOne({where:{email}})
    if(!found){
      return res.status(400).json({error:"No otp found request again"})
    }

    if(found.expiresAt < new Date()){
      return res.status(400).json({error:"OTP expired request again"})
    }
    if(found.otp != otp){
      return res.status(400).json({error:"Invalid OTP"})
    }

    res.status(200).json({message:"OTP verified successfully"})
  }catch(err){
    console.error(err)
    res.status(500).json({error:"Error in verifying OTP"})
  }
}

const resetPassword = async(req,res) =>{
  try{
    const {newPassword,email} = req.body;
    if(!newPassword){
      return res.status(400).json({error:"New password is required"})
    }

    const hashedPassword = await bcrypt.hash(newPassword,10)
    await User.update({password:hashedPassword},{where:{email}})
    await Otp.destroy({where:{email}})

    res.status(200).json({message:"Password reset successfully"})
  }catch(err){
    console.error(err)
    res.status(500).json({error:"Error in resetting password"})
  }
}

module.exports = { register, login, forgotPasswordRequestOtp, verifyOtp , resetPassword};