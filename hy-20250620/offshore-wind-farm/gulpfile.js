var gulp = require("gulp");
var browserify = require("browserify");
var source = require('vinyl-source-stream');
var tsify = require("tsify");
var watchify = require("watchify");
var gutil = require("gulp-util");
var uglify = require('gulp-uglify');
var buffer = require('vinyl-buffer');
var log = require('gulplog');


var watchedBrowserify = watchify(browserify({
    basedir: '.',
    debug: true,
    entries: ['src/index.ts'],
    cache: {},
    packageCache: {}
}).plugin(tsify));

function bundle() {
    return watchedBrowserify
        .bundle()
        .pipe(source('index.js'))
        .on('error', function(err){
            console.error(err.message);
        })
        .on('error', log.error)
        .pipe(gulp.dest("dist/js"));
}


gulp.task("default", bundle);

gulp.task('min', function() {
    return browserify({
        // standalone: 'ht.ppp',
        basedir: '.',
        // debug: true,
        entries: ['src/index.ts'],
        cache: {},
        packageCache: {}
    })
    // return watchify(browserify({
    //     // standalone: 'ht.ppp',
    //     basedir: '.',
    //     // debug: true,
    //     entries: ['src/index.ts'],
    //     cache: {},
    //     packageCache: {}
    // }))
    .plugin(tsify)
    .bundle()
    .on('error', function(err){
        console.error(err.message);
    })
    .pipe(source('index.js'))
    .pipe(buffer())
    .pipe(uglify())
    .pipe(gulp.dest("dist/js"))
});

watchedBrowserify.on("update", function(url)  {
    console.log((new Date()).toTimeString() + ' updated: ' + url[0]);
    bundle();
});
watchedBrowserify.on("log", gutil.log);