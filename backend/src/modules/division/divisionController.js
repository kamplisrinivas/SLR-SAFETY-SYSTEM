const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();


exports.getDivisions = async (req,res)=>{

  try {

    const divisions = await prisma.division.findMany({
      orderBy:{
        name:"asc"
      }
    });


    res.json({
      data: divisions
    });


  } catch(error){

    console.log(error);

    res.status(500).json({
      message:error.message
    });

  }

};