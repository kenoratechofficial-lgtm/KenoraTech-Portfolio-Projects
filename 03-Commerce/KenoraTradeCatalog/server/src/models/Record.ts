import mongoose,{Schema} from 'mongoose';
const schema=new Schema({title:{type:String,required:true,trim:true,maxlength:120},description:{type:String,required:true,trim:true,maxlength:1000},status:{type:String,default:'New',maxlength:40},createdAt:{type:Date,default:Date.now,index:true}},{collection:'kenoratradecatalogrecords',timestamps:true});
export default mongoose.model('KenoraTradeCatalogRecord',schema);

