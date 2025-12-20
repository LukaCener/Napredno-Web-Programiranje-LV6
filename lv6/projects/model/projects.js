var mongoose = require('mongoose');  
var projectSchema = new mongoose.Schema({  
  nazivProjekta: String,
  opisProjekta: String,
  cijenaProjekta: Number,
  obavljeniPoslovi: [String],
  datumPocetka: { type: Date, default: Date.now },
  datumZavrsetka: Date,
  clanoviTima: [String]
});
mongoose.model('Project', projectSchema);


