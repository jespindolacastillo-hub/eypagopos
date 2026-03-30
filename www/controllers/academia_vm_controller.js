app.controller('academiaVMController', function($scope, $location, $rootScope, $sce){
	
	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	document.addEventListener("deviceready", academyReady, false);


	function academyReady(){
		dev_width = screen.width;
		dev_height = screen.height;		
		var parent_container_height = dev_height - 80;
		$(".academia-container").height(parent_container_height);
		$(".academia-container").css("overflow", "scroll");
		var getURL = "http://devaprendiendovm.virtualmarket.mx/moodle/login/macarios.php?user="+ idTienda +"&pass=123456";
		var iframe = document.getElementById("iframeAprendiendo");
		iframe.src = getURL;
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";
         	
         	if(window.orientation == -90 || window.orientation == 90){
	        	orientation = "landscape";
         	}

		 	$(".general-container").height(dev_height - 80);

     	}, true);
     		
	}	

	$rootScope.direccion = $location.path();

	$scope.urlVideo = "";

	$scope.videos = [
		{
			imagen	: "images/play_video.svg",
			titulo	: "Video: Reglas de  Convivencia",
			url		: $sce.trustAsResourceUrl("https://www.youtube.com/watch?v=ZjoLQKyq76A")
		},
		{
			imagen	: "images/play_video.svg",
			titulo	: "Modelo AAA",
			url		: $sce.trustAsResourceUrl("https://www.youtube.com/watch?v=aN11IKt4Svg")
		},
		{
			imagen	: "images/play_video.svg",
			titulo	: "Aviso de Privacidad",
			url		: $sce.trustAsResourceUrl("https://www.youtube.com/watch?v=eOy-y9TTC-w")
		},
		{
			imagen	: "images/play_video.svg",
			titulo	: "Bootstrap",
			url		: $sce.trustAsResourceUrl("http://getbootstrap.com/")
		}
	];

	// Muestra modal con la url enviada desde la variable con formato json
	$scope.modalVideo = function(url) {
		$scope.urlVideo = url;
		$('#modal-video').modal('show');
	}
	

	// Cierra modal y la url del video la deja vacía para evitar que siga cargando el video
	$scope.modalVideoClose = function() {
		$scope.urlVideo = '';
		$('#modal-video').modal('hide');
	}
});