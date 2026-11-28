import { Router } from 'express';
import mongoose from 'mongoose';
const router=Router();
router.get('/',(_req,res)=>res.json({status:'ok',service:'KenoraDine API',version:'1.0.0',storage:mongoose.connection.readyState===1?'mongodb':'memory-demo'}));
export default router;
