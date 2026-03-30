app.controller('chatController', function($scope, $location, $rootScope, $log, $timeout){
	$rootScope.direccion = $location.path();
	//onBackPressed
	$rootScope.backHeader=function(){
	 window.location = "#home";
	}
	angular.element(document).ready(function () {
			//Obtener constante de Url desde ServicesHelper por ambiente
	     var urlRedVm = urlChatBot;
	     var flagRedirect = false;


	    //validar si es IOs para abrir en una pantalla emergente si es android abrir en el mismo iframe.
	    if (device.platform != "Android" && device.platform != "android") {
	      flagRedirect = true;
	      window.open(urlRedVm, "_system");
	    } else {
	      flagRedirect = false;
	      var iframe = document.getElementById("iframeAprendiendo");
	      iframe.src = urlRedVm;
	      console.log("iframe.src", iframe.src);
	    }

	   //timeout para redirect a home en el app.
	   if(flagRedirect){
	           $timeout(function(){
	               $location.path("/home");
	               $scope.$apply();
	               }, 300);
	   }

		var countChatBot = firebase.database().ref("Tiendas/"+idTienda+"/growth/contadores/chatbot");
			countChatBot.transaction(function(chat) {
					if(typeof chat == undefined){
						eventUrbanAirShip("cahtbot",1);
						return 1;
					}else{
						eventUrbanAirShip("cahtbot",chat+1);
						return chat+1;
					}
			 });
	});
});
