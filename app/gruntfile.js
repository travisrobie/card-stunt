module.exports = function(grunt) {
  grunt.initConfig({
    concurrent: {
      dev: {
        tasks: ['nodemon', 'watch'],
        options: {
          logConcurrentOutput: true
        }
      }
    },
    nodemon: {
      dev: {
        script: 'app.js',
        options: {
          ignore: ['node_modules/**', 'src/js/**', 'public/js/**', 'gruntfile.js'],
          env: {
            PORT: '8080'
          },
          callback: function (nodemon) {
            nodemon.on('log', function (event) {
              console.log(event.colour);
            });
            // opens browser on initial server start
            nodemon.on('config:update', function () {
              // Delay before server listens on port
              setTimeout(function() {
                // require('open')('http://localhost:5455');
              }, 1000);
            });
            // refreshes browser when server reboots
            nodemon.on('restart', function () {
              // Delay before server listens on port
              setTimeout(function() {
                console.log('live reload');
                require('fs').writeFileSync('.rebooted', 'rebooted');
              }, 2000);
            });
          }
        }
      }
    },
    sass: {
      dist: {
        options: {                
          outputStyle: 'compressed',
          sourceMap: true
        },
        files: {
          'public/css/main.css' : 'src/scss/main.scss'
        }
      }
    },
    jshint: {
      beforeuglify: ['src/js/master.js']
    },
    uglify: {
      my_target: {
        options: {
          sourceMap: true,
        },
        files: {
          'public/js/master.min.js': ['src/js/master.js', ]
        }
      }
    },
    watch: {
      all: {
        files: ['public/**/*.*', 'views/**/*.ejs'], // which files to watch
        options: {
          livereload: true,
        }
      },
      css: {
        files: ['src/scss/**/*.scss', 'src/scss/**/*.css'], // which files to watch
        tasks: ['sass']
      },
      js: {
        files: ['src/js/*.js'],
        tasks: ['uglify', 'jshint']
      },
      server: {
        files: ['.rebooted'],
        options: {
          livereload: true
        }
      } 
    },
  });

  grunt.loadNpmTasks('grunt-contrib-watch');
  grunt.loadNpmTasks('grunt-contrib-jshint');
  grunt.loadNpmTasks('grunt-contrib-uglify');
  grunt.loadNpmTasks('grunt-sass');
  grunt.loadNpmTasks('grunt-concurrent');
  grunt.loadNpmTasks('grunt-nodemon');

  grunt.registerTask('compile', [ 'sass', 'uglify', 'jshint']);
  grunt.registerTask('default', ['concurrent:dev']);
};

