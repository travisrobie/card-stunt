var port = 8080;
var express = require('express');

var path = require('path');
http = require('http');

var app = express();
var server = http.createServer(app);

var io = require('socket.io')(server);
var getPixels = require("get-pixels");

var params = require('./params.json');

var numConnections = 0;
var numPixels = 1;

var animationRunning = false;

var imageObj = {};

var animationTimer;
var animationFrame = 0;
var numFrames = 0;

// remplate engine to ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// STATIC FILES
app.use(express.static(path.join(__dirname, 'public')));

app.get('/', function (req, res) {
  if(imageObj.frames.length > 0){
    res.render('index',{frameData: imageObj});
  }else{
    res.render('error','Please try again in a minute');
  }
});

app.get('/preview', function (req, res) {
  if(imageObj.frames.length > 0){
    res.render('preview',{frameData: imageObj});
  }else{
    res.render('error','Please try again in a minute');
  }
});
 
getPixels(params.imageURL, function(err, pixels) {
  if(err) {
    console.log("Bad image path")
    return
  }

  var row = 0;
  var col = 0;
  numPixels = pixels.shape[1] * pixels.shape[2];
  numFrames = pixels.shape[0];
  
  imageObj.frames = [];

  imageObj.dimensions = {
    pixels: numPixels,
    rows: pixels.shape[2],
    cols: pixels.shape[1]
  }
  
  // console.log(pixels.shape.slice());

  for(var frame=0;frame<numFrames;frame++){

    imageObj.frames[frame] = {};
    row = 0;
    col = 0;

    for (var pixel=0;pixel<numPixels;pixel++){

      imageObj.frames[frame][params.seatArray[row][col]] = {
        red: pixels.get(frame,col,row,0),
        green: pixels.get(frame,col,row,1),
        blue: pixels.get(frame,col,row,2),
        opacity: pixels.get(frame,col,row,3)
      }

      col++;
      if(col >= pixels.shape[1]){
         col = 0;
         row++;
      }

    }
  }

  // console.log(imageObj.frames);

});

io.on('connection', function(socket){
    numConnections++;
    console.log(numConnections + ' USERS CONNECTED');
    // if(numConnections >= numPixels){
    if(numConnections > 0){
      console.log('connections found');
      // startAnimation();
    }

    socket.on('startAnimation', function (data) {
      // console.log(data);
      if(!animationRunning && data.pw == params.pw){
        startAnimation();
        console.log('starting animation');
        animationRunning = true;
      }
    });

    socket.on('stopAnimation', function (data) {
      // console.log(data);
      if(data.pw == params.pw){
        stopAnimation();
        console.log('stopping animation');
        animationRunning = false;
      }
    });

    socket.on('disconnect', function () {
        numConnections--;
        console.log(numConnections + ' USERS CONNECTED');
        // if(numConnections < numPixels){
        if(numConnections <= 0){
          console.log('stopping animation');
          stopAnimation();
        }
    }); 
});

function startAnimation(){
    // console.log('sending frame');
    io.emit('animationFrame', animationFrame);

    animationFrame++;
    if(animationFrame >= numFrames){
      animationFrame = 0;
    }

    animationTimer = setTimeout(function(){
      startAnimation();
    }, 50);
}

function stopAnimation(){
  clearTimeout(animationTimer);
}

module.exports = server.listen(port, function() {
  console.log("Express server listening on port " + port);
});
