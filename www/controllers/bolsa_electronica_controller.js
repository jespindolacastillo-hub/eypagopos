app.controller('bolsaElectronicaController', function($scope, $location, $rootScope){

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	document.addEventListener("deviceready", bolsaReady, false);


	function bolsaReady(){

		

		dev_width = screen.width;
		dev_height = screen.height;
		var parent_container_height = dev_height - 80;
		//$(".general-container").height(parent_container_height);
		$(".general-container").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";

         	if(window.orientation == -90 || window.orientation == 90){
	        	orientation = "landscape";
         	}

		 	//$(".general-container").height(dev_height - 80);

     	}, true);


	}


	$rootScope.direccion = $location.path();

	$scope.tarjeta = true;

	$("#tarjeta-tab").click(function(){
		$("#tarjeta-tab").addClass("active-offer-tab-color");
		$("#tarjeta-tab").removeClass("inactive-offer-tab-color");

		$("#ficha-tab").removeClass("active-offer-tab-color");
		$("#ficha-tab").addClass("inactive-offer-tab-color");
	});

	$("#ficha-tab").click(function(){
		$("#ficha-tab").addClass("active-offer-tab-color");
		$("#ficha-tab").removeClass("inactive-offer-tab-color");

		$("#tarjeta-tab").removeClass("active-offer-tab-color");
		$("#tarjeta-tab").addClass("inactive-offer-tab-color");
	});

	$scope.agregarModal = function() {
		$('#ModalAgregar').modal('show');
	}

});
