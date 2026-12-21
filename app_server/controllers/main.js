exports.index = (req, res) => res.sendFile('index.html', {root: require('path').join(__dirname, '../../public')});
