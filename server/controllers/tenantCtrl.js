import Room from '../models/Room.js';
import User from '../models/Room.js';
import Tenant from '../models/Tenant.js';

export const getTenants = async (req, res)=>{
    try{
        const {status, search} = req.query;
        const filter = {};

        if(status && status !== 'All'){
            filter.status = status;
        }

        if(search){
            filter.$or = [
                {name:{regex: search, options: 'i'}},
                {phone:{regex:search, options: 'i'}}
            ]
        }
        const tenants = await Tenant.find(filter)
            .populate('roomId', 'roomNumber floor totalBeds occupiedBeds rentPerBed')
            .sort({createdAt:-1});
        return res.status(200).json(tenants);
    }catch(err){
        return res.status(500).json({message:'Failed to load tenants', error:err.message});
    }
};

export const createTenant = async (req, res)=>{
    try{
        const {name, phone, roomId, securityDeposit = 0, checkInDate} = req.body;
        if(!name || !phone || !roomId){
            return res.status(400).json({message:'name, phone, and roomId are required'});
        }
        const room = await Room.findOneAndUpdate(
            {_id:roomId, $expr:{$lt:['$occupiedBeds', '$totalBeds']}},
            {$inc:{occupiedBeds:1}},
            {new:true}
        );
        if(!room){
            const existingRoom = await Room.findById(roomId);
            if(!existingRoom){
                return res.status(404).json({message:'Room not found'});
            }
            return res.status(400).json({message:'Room is already full'});
        }
        const tenant = await Tenant.create({
            name:String(name).trim(),
            phone:String(phone).trim(),
            roomId,
            securityDeposit: Number(securityDeposit) || 0,
            checkInDate: checkInDate ? new Date(checkInDate) : new Date(),
            status:'Active'
        });
        const populated = await tenant.populate('roomId', 'roomNumber floor totalBeds occupiedBeds rentPerBed');
        return res.status(201).json(populated);
    }catch(err){
        return res.status(500).json({message:'Failed to onboard tenant', error:err.message});
    }
};

export const vacateTenant = async (req, res) =>{
    try{
        const tenant = await Tenant.findById(req.params.id);
        if(!tenant){
            return res.status(404).json({message:'Tenant not found'});
        }
        if(tenant.status === 'Vacated'){
            return res.status(400).json({message:'Tenant is already vacated'});
        }
        tenant.status = 'Vacated';
        await tenant.save();
        await Room.findOneAndUpdate(
            {_id:tenant.roomId, occupiedBeds: {$gt:0}},
            {$inc:{occupiedBeds:-1}}
        );
        const populated = await tenant.populate('roomId', 'roomNumber floor totalBeds occupiedBeds rentPerBed');
        return res.status(200).json(populated);
    }catch(err){
        return res.status(500).json({message:'Failed to vacate tenant', error:err.message});
    }
}
