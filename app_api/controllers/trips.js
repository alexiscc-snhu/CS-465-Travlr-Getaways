const Trip = require('../models/travlr');

const tripsList = async (req, res) => {
  try {
    const trips = await Trip.find({}).lean().exec();
    return res.status(200).json(trips);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to retrieve trips' });
  }
};

const tripsFindByCode = async (req, res) => {
  try {
    const trips = await Trip.find({ code: req.params.tripCode }).lean().exec();
    if (!trips.length) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    return res.status(200).json(trips);
  } catch (err) {
    return res.status(500).json({ message: 'Unable to retrieve trip' });
  }
};

const fields = ['code', 'name', 'length', 'start', 'resort', 'perPerson', 'image', 'description'];
const tripData = body => Object.fromEntries(fields.filter(key => Object.hasOwn(body, key)).map(key => [key, body[key]]));
const handleError = (res, err) => res.status(err.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(err.name) ? 400 : 500).json({ message: err.code === 11000 ? 'Trip code already exists' : err.name === 'ValidationError' || err.name === 'CastError' ? err.message : 'Database operation failed' });
const tripsAdd = async (req, res) => {
  try {
    const data = tripData(req.body || {});
    if (await Trip.exists({code: data.code})) return res.status(409).json({message: "Trip code already exists"});
    return res.status(201).json(await Trip.create(data));
  }
  catch (err) { return handleError(res, err); }
};
const tripsUpdate = async (req, res) => {
  try {
    const data = tripData(req.body || {});
    delete data.code;
    const trip = await Trip.findOneAndUpdate({code: req.params.tripCode}, {$set: data}, {new: true, runValidators: true});
    return trip ? res.status(200).json(trip) : res.status(404).json({message: 'Trip not found'});
  } catch (err) { return handleError(res, err); }
};
const tripsDelete = async (req, res) => {
  try {
    const trip = await Trip.findOneAndDelete({code: req.params.tripCode});
    return trip ? res.sendStatus(204) : res.status(404).json({message: 'Trip not found'});
  } catch (err) { return handleError(res, err); }
};
module.exports = { tripsList, tripsFindByCode, tripsAdd, tripsUpdate, tripsDelete };
