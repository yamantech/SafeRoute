import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({username:{type:String,required:true,unique:true}, passwordHash:{type:String,required:true}, role:{type:String,enum:['user','moderator','admin'],default:'user',required:true}}, {timestamps:true});
const sessionSchema = new mongoose.Schema({tokenHash:{type:String,required:true,unique:true},user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},expiresAt:{type:Date,required:true,index:{expires:0}}}, {timestamps:true});
const reportSchema = new mongoose.Schema({
  user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},clientSubmissionId:{type:String,required:true},fingerprint:{type:String,required:true},
  category:{type:String,required:true},locationDescription:{type:String,required:true},coordinates:{type:[Number],default:undefined},
  incidentDate:{type:String,required:true},incidentTime:{type:String,default:null},description:{type:String,required:true},evidenceUrl:{type:String,default:null},
  moderation:{type:String,default:'pending-review'},verification:{type:String,default:'unverified'},locationConfidence:{type:String,default:'unreviewed'},roadCondition:{type:String,default:'unknown'},expiresAt:{type:Date,default:null},
  audit:[{action:{type:String,required:true},at:{type:Date,required:true},actor:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true}}]
}, {timestamps:true,versionKey:false});
reportSchema.index({user:1,clientSubmissionId:1},{unique:true});
export const UserModel=mongoose.model('User',userSchema);
export const SessionModel=mongoose.model('Session',sessionSchema);
export const ReportModel=mongoose.model('RoadReport',reportSchema);
