//filtro para poner la primera letra en mayúscula
app.filter("capitalize", function(){
    return function(texto) {
        if(texto != null){
			texto = texto.toLowerCase();
			return texto.charAt(0).toUpperCase() + texto.slice(1);
        }
    }
});
//Filtro para cortar nombre tienda
app.filter('cortarTexto', function(){
    return function(input, limit){
      return (input.length > limit) ? input.substr(0, limit)+'...' : input;
    };
});
//Carga de algunos elementos
app.controller('homeController', function($scope, $timeout, $location, $rootScope,factoryExample,UsuariosService){

$scope.totalGanar = 0;

  $rootScope.initFirebase(undefined, idTienda);

	// getPublicidades();
	$rootScope.perfilPendiente = false;
    $rootScope.usu= infoService.usuario;

	if (!$scope.$$phase) $scope.$apply();
  
  /** Se comenta funcionalidad de completar perfil
  $timeout(function(){
		if($rootScope.PermisoPerfil)
		$rootScope.validarPerfiles();
  },5000);
  */

    $scope.myTop = null;
    $scope.result = {
        totalProducts : 0,
        tiempoSeg: 'Undefinido',
        fecha: '',
        tiendaId: parseInt(idTienda)
    };
    $scope.topList = [];
    $scope.introContentShown = true;
    $scope.resultContentShow = false;
    $scope.errorMessage = false;
    $scope.isTimerRunning = false;
    $scope.timerData =  {
        delay: 3,
        legend: ['Ahora', "Listos", "Preparados"]
    };

		$scope.totalOportunidadesRetos = function (){
			firebase.database().ref("Tiendas/"+idTienda+"/retosContadores/vigentes").on("value",function(snapshot){
				if (typeof snapshot.val() != undefined && snapshot.val() != null) {
					$scope.totalGanar = snapshot.val().montoMaximo - snapshot.val().montoGanado;
					if ($scope.totalGanar < 0) {
						$scope.totalGanar = 0;
					}
				}

			});
		}

	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

	$rootScope.direccion = $location.path();
	$rootScope.device = null;
  $scope.bndObteniendoSaldo = false;

	/*
	* Cuando el documento este listo, generar las cargas de documentos y otros archivos
	*/
    document.addEventListener("deviceready", onDeviceReady, false);
    // angular.element(document).ready(function () {
        function onDeviceReady(){


          /*  if(window.localStorage.getItem("ayudaHome")==null){
                setTimeout($rootScope.pintarAyuda,1000);
                window.localStorage.setItem("ayudaHome",true);
            }*/

						//addTagUrbanAirShip("firstInApp");

          setTimeout(function(){
            console.warn(".: HOME InfoService startSaveSession",startSaveSession,infoService.usuarioCajero);
  					if(startSaveSession == null && infoService && infoService.usuarioCajero){
    						console.warn("** save sessiones");
                UsuariosService.setFirebase(firebase);
    						UsuariosService.saveSessiones();
            		startSaveSession = 1;
  					}
          },1000);
        	// DocumentosCouch.actualizarCarruselBanners();

            console.log("ready document Home");
            //$("#mp-pusher").removeAttr( 'style' );

    		/*Inicia Replicacion constante*/
    		if($rootScope.startSynchronize){
          $rootScope.startSynchronize = false;
    			//$scope.cargaProcesosSync();
          $scope.procesosIniciales();
    		}
						$scope.totalOportunidadesRetos();
        }

    $scope.goToSales = function(){
    $rootScope.elementsVid = [];
	    $location.path("/sales");
      navigator.vibrate(50); //[1000, 1000, 3000, 1000, 5000]
        // $scope.$apply();
    }
    $scope.goToInventory = function(){
      $rootScope.elementsVid = [];
    	$location.path("/inventario_menu");
        navigator.vibrate(50);
        // $scope.$apply();
    }
    $scope.goToShopping = function(){
      $rootScope.elementsVid = [];
     	$location.path("/compras");
        navigator.vibrate(50);
        // $scope.$apply();
    }
    $scope.goToBusiness = function(){
      $rootScope.elementsVid = [];
    	$location.path("/mi-negocio-mosaico");
        navigator.vibrate(50);
        // $scope.$apply();
    }
    $scope.goToElectronicBag = function(){
      $rootScope.elementsVid = [];
    	$location.path("/bolsa-electronica");
        navigator.vibrate(50);
        // $scope.$apply();
    }
    $scope.goToOffers = function(){
      $rootScope.elementsVid = [];
        $location.path("/ofertas");
        navigator.vibrate(50);
        //$scope.messageShow("¡Disponible Próximamente!",2000);
        // $scope.$apply();
    }
    $scope.goToAcademics = function(){
      $rootScope.elementsVid = [];
     	$location.path("/academia-vm");
        navigator.vibrate(50);
        // $scope.$apply();
    }
    $scope.goToRed = function(){
      if ($rootScope.networkStatusConnection) {
        $rootScope.elementsVid = [];
        $location.path("/red-vm");
        navigator.vibrate(50);
      }
      else {
        $rootScope.elementsVid = [];
        $("#sinNetWorkRetos").modal("show");
      }
    };

    $scope.goToRecargaTA = function()
    {
      if ($rootScope.networkStatusConnection  ) {
        $location.path("/recargaTA");
        navigator.vibrate(50);
      }
      else {
        $("#sinNetWorkRetos").modal("show");
      }
    }

    $scope.goToOrders = function(){
        $rootScope.elementsVid = [];
        // $location.path("/ofertas");
        navigator.vibrate(50);
        $scope.messageShow("¡Disponible Próximamente!",2000);
    };

		$scope.goToCoupons = function(){
      $rootScope.elementsVid = [];
        if ($rootScope.networkStatusConnection  ) {
          $location.path("/retos");
          navigator.vibrate(50);
        //  $scope.messageShow("¡Disponible Próximamente!",2000);
      }
      else {
        $("#sinNetWorkRetos").modal("show");
      }
    };

    $scope.goToTelepeajes = function(){
        $location.path("/telepeajes");
        navigator.vibrate(50);
    };

    $scope.goToPS = function(){
      $location.path("/pagoServicio");
      navigator.vibrate(50);
    };
    $scope.goToTE = function(){
        $location.path("/tarjetas-electronicas");
        navigator.vibrate(50);
    };

    $scope.goToOrder = function(){
      $location.path("/pedidos");
      navigator.vibrate(50);
    };
    $scope.goToOrderNuevo  = function(){
      $('#modalNuevoModuloPedidos').modal('show');
	  	pintarCarruselNuevoModulo();
      navigator.vibrate(50);
    };

    $scope.getFormattedDate = function () {
        var d = new Date();
        var m = d.getMonth() + 1 ;
        if(m < 10)
            m = '0' + m;
        return d.getFullYear() + '-' + m + '-' + d.getDate() + ' 00:00:00.00';
    }

	$scope.completarPerfil = function()
	{
		cordova.plugins.diagnostic.isLocationAvailable(function(available){
			if(available || $rootScope.isTPV)
			{
				if($rootScope.pathToPerfiles){
          $location.path("/perfil");
        } else {
          $location.path("/perfilRegistro");
        }
				if (!$scope.$$phase) $scope.$apply();
			}
			else{
				$("#modalSinGPS").modal("show");
			}
		}, function(error){
			if($rootScope.pathToPerfiles){
        $location.path("/perfil");
      } else {
        $location.path("/perfilRegistro");
      }
			if (!$scope.$$phase) $scope.$apply();
		});
	}

	$scope.availableGPS = function()
	{
		cordova.plugins.diagnostic.switchToLocationSettings();
		$("#modalSinGPS").modal("hide");
	}
    
});
