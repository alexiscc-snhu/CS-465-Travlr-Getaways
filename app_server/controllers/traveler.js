exports.travel = async (req, res) => {
  const endpoint = `http://127.0.0.1:${req.socket.localPort}/api/trips`;
  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      return res.status(502).send('Unable to retrieve trips from the API.');
    }
    const records = await response.json();
    if (!Array.isArray(records)) {
      return res.status(502).send('Unexpected trip data from the API.');
    }
    const trips = records.map(trip => ({ ...trip, description: trip.description.split('\n\n') }));
    return res.render('travel', { title: 'Travlr Getaways - Travel', trips, message: trips.length ? '' : 'No trips are currently available.' });
  } catch (err) {
    return res.status(500).send('Unable to load travel information.');
  }
};
