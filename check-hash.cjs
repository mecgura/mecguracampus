const b = require('bcryptjs');
const h = '$2b$10$flNewtsKIV0dj4yNsEeCHuRGoG2C2Z.hRPcSJaOBMPS6dzozlFzQG';
console.log('OLD hash matches Admin@12345:', b.compareSync('Admin@12345', h));
const fresh = b.hashSync('Admin@12345', 10);
console.log('Fresh hash:', fresh);
console.log('Fresh matches:', b.compareSync('Admin@12345', fresh));
console.log('School hash:', b.hashSync('School@12345', 10));
console.log('Parent hash:', b.hashSync('Parent@12345', 10));
