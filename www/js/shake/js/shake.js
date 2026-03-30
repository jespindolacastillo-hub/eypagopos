var Shake = function(time) {
    this.time = time;
};

Shake.prototype = {
	doShake: function(elementId) {
		var el = document.getElementById(elementId);
		el.classList.add("shake");

	    setTimeout(function(){
	        el.classList.remove("shake");
	    }, this.time);
	}	
};
