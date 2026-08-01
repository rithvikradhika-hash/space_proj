import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
const register =async(req,res)=>{
    const body = req.body;
    const {name,email,password}=body;

    //check if user aldready exists

    const userExists = await prisma.user.findUnique({
        where : {email: email},

    });
    if (userExists){
        return res.status(400).json({error:"User aldready exists in this email"});
    }

    //hash password

    const salt = await bcrypt.genSalt(10)
    const hashedpassword = await bcrypt.hash(password,salt);

    const user = await prisma.user.create({
        data:{
            name,
            email,
            password : hashedpassword,

        },
    });

    res.status(201).json({
        status: "success",
        data : {
            user: {
                id: user.id,
                name: name,
                email: email,
            }
        }
    })
};


const login = async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
        where: { email: email },
    });
    if (!user) {
        return res.status(401).json({ error: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password" });
    }

    res.status(200).json({
        status: "success",
        data: {
            user: {
                id: user.id,
              
                email: user.email,
            }
        }
    });
};

export { register, login };