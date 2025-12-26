const {DataTypes} = require('sequelize');
const {sequelize} = require("../config/database")

const Otp = sequelize.define('otp',{
    email:{
        type:DataTypes.STRING,
        allowNull:false,
    },
    otp:{
        type:DataTypes.INTEGER,
        allowNull:false
    },
    expiresAt:{
        type:DataTypes.DATE,
        allowNull:false
    }
})

module.exports = Otp