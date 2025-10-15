const app = require("./app");
const { DBConnect } = require("./app/config/mongodb");

DBConnect();

const port = 3000;
app.listen(port, ()=>{
    console.log('server run on http://localhost:' + port);
})