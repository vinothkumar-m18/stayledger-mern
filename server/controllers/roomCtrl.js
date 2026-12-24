import Room from '../models/Room.js';

export const getRooms = async (req, res)=>{
    try{
        const rooms = await Room.find().sort({floor:1, roomNumber:1});
        return res.status(200).json(rooms);
    }catch(err){
        return res.status(500).json({message:'Failed to load rooms', error:err.message});
    }
};

export const createRoom = async (req, res)=>{
    try{
        const {roomNumber, floor, totalBeds, rentPerBed, lastMeterReading = 0} = req.body || {};        
        if(!roomNumber || floor === undefined || !totalBeds || rentPerBed === undefined){
            return res.status(400).json({message:'roomNumber, floor, totalBeds and rentPerBed are required'});
        }
        if(Number(totalBeds) < 0 || Number(rentPerBed) < 0 || Number(lastMeterReading) < 0){
            return res.status(400).json({message:'Invalid bed count, rent, or meter reading'});
        }
        if(
            !Number.isFinite(Number(floor)) || 
            !Number.isFinite(Number(totalBeds)) ||
            !Number.isFinite(Number(rentPerBed)) || 
            !Number.isFinite(Number(lastMeterReading))
        ){
            return res.status(400).json({message:'Numeric fields must contain valid numbers'});
        }
        const normalizedRoomNumber = String(roomNumber).trim();
        const exists = await Room.findOne({roomNumber:normalizedRoomNumber});
        const count = await Room.countDocuments({});
        console.log('Current room count:', count);   
        if(exists){
            return res.status(400).json({message:'Room number already exists'});
        }
        // Add temporarily in your createRoom controller, before Room.create():
        const room = await Room.create({
            roomNumber:normalizedRoomNumber,
            floor:Number(floor),
            totalBeds:Number(totalBeds),
            occupiedBeds:0,
            rentPerBed:Number(rentPerBed),
            lastMeterReading:Number(lastMeterReading)
        });
        return res.status(201).json(room);
    }catch(err){
        return res.status(500).json({message:'Failed to create room', error:err.message});
    }
};