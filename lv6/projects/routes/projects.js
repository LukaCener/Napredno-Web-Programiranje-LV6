var express = require('express'),
    router = express.Router(),
    mongoose = require('mongoose'), // mongo connection
    bodyParser = require('body-parser'), // parses information from POST
    methodOverride = require('method-override'); // used to manipulate POST

// Any requests to this controller must pass through this 'use' function
// Copy and pasted from method-override
router.use(bodyParser.urlencoded({ extended: true }))
router.use(methodOverride(function(req, res){
    if (req.body && typeof req.body === 'object' && '_method' in req.body) {
        // look in urlencoded POST bodies and delete it
        var method = req.body._method
        delete req.body._method
        return method
    }
}));

// Build the REST operations at the base for projects
// This will be accessible from http://127.0.0.1:3000/projects if the default route for / is left unchanged
router.route('/')
    // GET all projects
    .get(async function(req, res, next) {
        try {
            // retrieve all projects from MongoDB using promises
            var projects = await mongoose.model('Project').find({});
            res.format({
                // HTML response will render the index.jade file in the views/projects folder.
                // We are also setting "projects" to be an accessible variable in our jade view
                html: function(){
                    res.render('projects/index', {
                        title: 'Svi projekti',
                        "projects" : projects
                    });
                },
                // JSON response will show all projects in JSON format
                json: function(){
                    res.json(projects);
                }
            });
        } catch (err) {
            next(err);
        }
    })
    // POST a new project
    .post(async function(req, res) {
        try {
            var projectData = req.body;
            
            // Handle team members - split by comma or newline if it's a string
            if (typeof projectData.clanoviTima === 'string' && projectData.clanoviTima.trim() !== '') {
                projectData.clanoviTima = projectData.clanoviTima.split(/[,\n]/).map(function(member) {
                    return member.trim();
                }).filter(function(member) {
                    return member.length > 0;
                });
            } else if (!Array.isArray(projectData.clanoviTima)) {
                projectData.clanoviTima = [];
            }
            
            // Handle completed tasks - split by comma or newline if it's a string
            if (typeof projectData.obavljeniPoslovi === 'string' && projectData.obavljeniPoslovi.trim() !== '') {
                projectData.obavljeniPoslovi = projectData.obavljeniPoslovi.split(/[,\n]/).map(function(task) {
                    return task.trim();
                }).filter(function(task) {
                    return task.length > 0;
                });
            } else if (!Array.isArray(projectData.obavljeniPoslovi)) {
                projectData.obavljeniPoslovi = [];
            }
            
            // Convert price to number
            if (projectData.cijenaProjekta) {
                projectData.cijenaProjekta = parseFloat(projectData.cijenaProjekta);
            }
            
            // call the create function for our database using promises
            var createdProject = await mongoose.model('Project').create(projectData);
            res.format({
                // HTML response will redirect back to the projects page
                html: function(){
                    res.location("projects");
                    res.redirect("/projects");
                },
                // JSON response will show the newly created project
                json: function(){
                    res.json(createdProject);
                }
            });
        } catch (err) {
            res.send({ msg: 'error: ' + err });
        }
    });

/* GET New Project page. */
router.get('/new', function(req, res) {
    res.render('projects/new', { title: 'Dodaj novi projekt' });
});

// Route middleware to validate :id
router.param('id', async function(req, res, next, id) {
    try {
        // find the ID in the Database using promises
        var project = await mongoose.model('Project').findById(id);
        if (!project) {
            var err = new Error('Not Found');
            err.status = 404;
            next(err);
        } else {
            // save the new item in the req
            req.id = id;
            next(); 
        }
    } catch (err) {
        next(err);
    }
});

router.route('/:id')
    .get(async function(req, res, next) {
        try {
            var project = await mongoose.model('Project').findById(req.id);
            if (!project) {
                var err = new Error('Not Found');
                err.status = 404;
                next(err);
            } else {
                var projectStartDate = project.datumPocetka ? project.datumPocetka.toISOString().substring(0, project.datumPocetka.toISOString().indexOf('T')) : '';
                var projectEndDate = project.datumZavrsetka ? project.datumZavrsetka.toISOString().substring(0, project.datumZavrsetka.toISOString().indexOf('T')) : '';
                res.format({
                    html: function(){
                        res.render('projects/show', {
                            "projectStartDate" : projectStartDate,
                            "projectEndDate" : projectEndDate,
                            "project" : project
                        });
                    },
                    json: function(){
                        res.json(project);
                    }
                });
            }
        } catch (err) {
            next(err);
        }
    });

router.route('/:id/edit')
    .get(async function(req, res, next) {
        try {
            var project = await mongoose.model('Project').findById(req.id);
            if (!project) {
                var err = new Error('Not Found');
                err.status = 404;
                next(err);
            } else {
                var projectStartDate = project.datumPocetka ? project.datumPocetka.toISOString().substring(0, project.datumPocetka.toISOString().indexOf('T')) : '';
                var projectEndDate = project.datumZavrsetka ? project.datumZavrsetka.toISOString().substring(0, project.datumZavrsetka.toISOString().indexOf('T')) : '';
                res.format({
                    html: function(){
                        res.render('projects/edit', {
                            title: 'Projekt ' + project._id,
                            "projectStartDate" : projectStartDate,
                            "projectEndDate" : projectEndDate,
                            "project" : project
                        });
                    },
                    json: function(){
                        res.json(project);
                    }
                });
            }
        } catch (err) {
            next(err);
        }
    })
    .put(async function(req, res, next) {
		try {
			var updateData = req.body;
			
			// Handle team members - split by comma or newline if it's a string
			if (typeof updateData.clanoviTima === 'string' && updateData.clanoviTima.trim() !== '') {
				updateData.clanoviTima = updateData.clanoviTima.split(/[,\n]/).map(function(member) {
					return member.trim();
				}).filter(function(member) {
					return member.length > 0;
				});
			} else if (!Array.isArray(updateData.clanoviTima)) {
				updateData.clanoviTima = [];
			}
			
			// Handle completed tasks - split by comma or newline if it's a string
			if (typeof updateData.obavljeniPoslovi === 'string' && updateData.obavljeniPoslovi.trim() !== '') {
				updateData.obavljeniPoslovi = updateData.obavljeniPoslovi.split(/[,\n]/).map(function(task) {
					return task.trim();
				}).filter(function(task) {
					return task.length > 0;
				});
			} else if (!Array.isArray(updateData.obavljeniPoslovi)) {
				updateData.obavljeniPoslovi = [];
			}
			
			// Convert price to number
			if (updateData.cijenaProjekta) {
				updateData.cijenaProjekta = parseFloat(updateData.cijenaProjekta);
			}
			
			var updatedProject = await mongoose.model('Project').findByIdAndUpdate(req.id, updateData, { new: true });
			res.format({
				html: function(){
					res.redirect("/projects/" + updatedProject._id);
				},
				json: function(){
					res.json(updatedProject);
				}
			});
		} catch (err) {
			res.send("There was a problem updating the information to the database: " + err);
		}
	})
    .delete(async function (req, res) {
		try {
			var deletedProject = await mongoose.model('Project').findOneAndDelete({ _id: req.id });
			if (!deletedProject) {
				return res.status(404).send({ message: 'Project not found' });
			}
			console.log('DELETE removing ID: ' + deletedProject._id);
			res.format({
				html: function () {
					res.redirect("/projects");
				},
				json: function () {
					res.json({ message: 'deleted', item: deletedProject });
				}
			});
		} catch (err) {
			res.status(500).send("Error deleting project: " + err);
		}
	});


module.exports = router;


