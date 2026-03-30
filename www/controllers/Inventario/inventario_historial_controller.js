app.controller('inventarioRegistroController', function($scope, $location, $rootScope, factoryDownload){

	$rootScope.backHeader=function(){
		window.location = "#inventario_menu";
	}


	//PARA BUSCADOR
	$rootScope.direccion = $location.path();
	$rootScope.$apply();

	document.addEventListener("deviceready", inventarioReady, false);

	function inventarioReady(){
		$rootScope.objSearchResult=[];
		$rootScope.objSearchResultSecond=[];
		$rootScope.textSearchProduct="";
		$rootScope.msgRespSearchProd="";
		$rootScope.respSearchProductShow = false;

        window.addEventListener("orientationchange", function orientationChange(e) {
         var orientation="portrait";
         if(window.orientation == -90 || window.orientation == 90){
	        orientation = "landscape";
         }
     	}, true);

        //buscarRegistros();
        var ayer=getFechaFormatoBusquedaHoy();
        var hoy=getFechaFormatoBusquedaHoy(1);
        buscarRegistrosPorFecha(ayer,hoy);

     	$("#bucar-registros").click(function() {
			if($rootScope.networkStatusConnection){
        var fechaInicio = $("#fechaInicio-registroInventario").val().split('/');
        var fechaFin = $("#fechaFin-registroInventario").val().split('/');
				var inicio = fechaInicio[2] + '-' + fechaInicio[1] + '-' + fechaInicio[0];
				var fin = fechaFin[2] + '-' + fechaFin[1] + '-' + fechaFin[0] + '23:59:59.999';

				if ($("#fechaInicio-registroInventario").val() == "" || $("#fechaFin-registroInventario").val() == "") {
					$scope.messageShow("<strong>¡Upss Ambas fechas son requeridas!</strong>",'3000');
					return;
				}

				if (new Date(fechaInicio[1] + '/' + fechaInicio[0] + '/' + fechaInicio[2]) > new Date(fechaFin[1] + '/' + fechaFin[0] + '/' + fechaFin[2])) {
					$scope.messageShow("<strong>¡Upss El rango de fecha es incorrecto!</strong>",'3000');
					return;
				}

				console.log("inicio", inicio);
				console.log("fin", fin);
				buscarRegistrosPorFecha(inicio,fin);
			}else{
				$("#sinNetWorkRetos").modal("show");
			}
		});
        //Carga de calendario
        var todayDate = new Date();
        $('.datepicker').datepicker({
            autoclose: true,
            disableTouchKeyboard: true,
            language: "es",
            format: 'dd/mm/yyyy',
            setDate: todayDate
        });
        console.log(today);
        $("#fechaInicio-registroInventario").val(todayDate.getDate()+"/"+(todayDate.getMonth()+1)+"/"+todayDate.getFullYear());
        $("#fechaFin-registroInventario").val(todayDate.getDate()+"/"+todayDate.getMonth()+"/"+todayDate.getFullYear());
     }

	$scope.registrosArr=[];
	var objectToOrder = [];
	function buscarRegistros(){
		$scope.registrosArr=[];
		$rootScope.$apply();
		objectTosSort = [];
		objectToOrder = [];

		var refS = firebase.database().ref("Tiendas/" + idTienda + "/salidasInventario");
		refS.orderByChild("fechaHora").once("value", function(snapshot) {
			//agregarRegistros(snapshot.val(),"salida");
			objectToOrder.push(snapshot.val());

			var refE = firebase.database().ref("Tiendas/" + idTienda + "/entradasInventario");
			refE.orderByChild("fechaHora").once("value", function(snapshot) {
			//	agregarRegistros(snapshot.val(),"entrada");
				objectToOrder.push(snapshot.val());

				var refA = firebase.database().ref("Tiendas/"+idTienda+"/ajustesInventario");
				refA.orderByChild("fechaHora").once("value", function(snapshot) {
				//	agregarRegistros(snapshot.val(),"ajuste");
					objectToOrder.push(snapshot.val());
					agrupatodos(objectToOrder);

					//ordenarRegistros();
				});
				//ordenarRegistros();

			});
		});
	};

		var object = [];

	function buscarRegistrosPorFecha(inicio,fin){
		$scope.registrosArr=[];
		$rootScope.$apply();
		objectTosSort = [];
		objectToOrder = [];

		var refS = firebase.database().ref("Tiendas/" + idTienda + "/salidasInventario");
		refS.orderByChild("fechaHora").startAt(inicio).endAt(fin).once("value", function(snapshot) {
			//agregarRegistros(snapshot.val(),"salida");
			objectToOrder.push(snapshot.val());

			var refE = firebase.database().ref("Tiendas/" + idTienda + "/entradasInventario");
			refE.orderByChild("fechaHora").startAt(inicio).endAt(fin).once("value", function(snapshot) {
				//agregarRegistros(snapshot.val(),"entrada");
				objectToOrder.push(snapshot.val());

				var refA = firebase.database().ref("Tiendas/"+idTienda+"/ajustesInventario");
				refA.orderByChild("fechaHora").startAt(inicio).endAt(fin).once("value", function(snapshot) {
					//agregarRegistros(snapshot.val(),"ajuste");
					objectToOrder.push(snapshot.val());
					agrupatodos(objectToOrder);
					//ordenarRegistros();
				});

			});
		});
	};

	function agregarRegistros(snapshot,tipo){
		console.log("snapshot!",snapshot);
		console.log("snapshot!",typeof snapshot!="undefined"&&snapshot!=null);
		if(typeof snapshot!="undefined"&&snapshot!=null){
			var keys = Object.keys(snapshot);
			if (keys.length > 0) {
				for (var i = 0; i < keys.length; i++) {
					console.log("keys[i]!",keys[i]);
					console.log("snapshot[keys[i]]!",snapshot[keys[i]]);
					if(typeof snapshot[keys[i]].fechaHora != "undefined" || snapshot[keys[i]].fechaHora!=null){
						var aux=snapshot[keys[i]].fechaHora.split(" ");
						snapshot[keys[i]].fecha=aux[0];
						snapshot[keys[i]].hora=aux[1];
					}
					snapshot[keys[i]].tipo=tipo;



					$scope.registrosArr.push(snapshot[keys[i]]);

				}
			}
		}

	 	object.push($scope.registrosArr);
		console.log("ibject before", object);
		if (object.length == 3) {
			$scope.registrosArr = object[0];
		}

		console.log("sorted",object.sort(function(a,b){

  		return new Date(b.fechaHora) - new Date(a.fechaHora);
	}));


	console.log("object after", object);
		console.log("$scope.registrosArr!",$scope.registrosArr);

		setTimeout(function(){
				console.log("ordenar ultimo");
 				ordenarRegistros();
 		},3000);
	};


var objectTosSort = [];
function agrupatodos(snapshot){


 		console.log("snapshot!",snapshot);
		for(var j = 0; j < snapshot.length; j++){
 			if(typeof snapshot[j]!="undefined"&&snapshot[j]!=null){

				var keys = Object.keys(snapshot[j]);
				if (keys.length > 0) {
					for (var i = 0; i < keys.length; i++) {
 						if(typeof snapshot[j][keys[i]].fechaHora != "undefined" || snapshot[j][keys[i]].fechaHora!=null){
							var aux=snapshot[j][keys[i]].fechaHora.split(" ");
							snapshot[j][keys[i]].dateNumber = Date.parse(snapshot[j][keys[i]].fechaHora)
							snapshot[j][keys[i]].fecha=aux[0];
							snapshot[j][keys[i]].hora=aux[1];
						}

						if (j == 0) {
								snapshot[j][keys[i]].tipo = "salida";

								if(typeof snapshot[j][keys[i]].productos != "undefined" || snapshot[j][keys[i]].productos!=null){
									var tipoMov = snapshot[j][keys[i]].productos[0].tipo;
									if(tipoMov == 1){
										snapshot[j][keys[i]].tipoMov = "CONSUMO";
									} else if(tipoMov == 2){
										snapshot[j][keys[i]].tipoMov = "CADUCO";
									} else if(tipoMov == 3){
										snapshot[j][keys[i]].tipoMov = "MERMA";
									} else if(tipoMov == 4){
										snapshot[j][keys[i]].tipoMov = "OTRO";
									}
								}

						}else if(j == 1) {
								snapshot[j][keys[i]].tipo= "entrada";
						}else if(j == 2){
							snapshot[j][keys[i]].tipo = "ajuste";
						}

						objectTosSort.push(snapshot[j][keys[i]]);

						if ((j == snapshot.length-1) && (i == keys.length-1)) {

							objectTosSort.sort(function(a,b){
						  return  b.dateNumber  -  a.dateNumber ;
						});
						}

					//	$scope.registrosArr.push(snapshot[j][keys[i]]);

					}
				}
			}

		}
		$scope.registrosArr = objectTosSort;
		$scope.$apply();

}


	function ordenarRegistros(){
		var aux=$scope.registrosArr.sort(compare);
		$scope.registrosArr=aux;

		console.log("aux",$scope.registrosArr);

		$scope.$apply();

	};

	function compare(a,b) {
	  if (a.fechaHora > b.fechaHora)
	    return -1;
	  if (a.fechaHora < b.fechaHora)
	    return 1;
	  return 0;
	}

	function getFechaFormatoBusqueda(str,aux) {
		var dateFormatted = new Date(str);
		if(typeof aux!="undefined"||aux!=null){
			dateFormatted.setDate(dateFormatted.getDate() + aux);
		}
		var m = dateFormatted.getUTCMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dateFormatted.getUTCDate() < 10 ? "0" + dateFormatted.getUTCDate() : dateFormatted.getUTCDate();
		var dateString = dateFormatted.getUTCFullYear() + "-" + m + "-" + d;
		return dateString;
	}

	function getFechaFormatoBusquedaHoy(aux) {
		var dateFormatted = new Date();
		if(typeof aux!="undefined"||aux!=null){
			dateFormatted.setDate(dateFormatted.getDate() + aux);
		}
		var m = dateFormatted.getUTCMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dateFormatted.getUTCDate() < 10 ? "0" + dateFormatted.getUTCDate() : dateFormatted.getUTCDate();
		var dateString = dateFormatted.getUTCFullYear() + "-" + m + "-" + d;
		return dateString;
	}

	$scope.mostrarDetalleRegistroInventario=function(index){
		console.log("mostrarDetalleRegistroInventario index!",index);
		if($("#inventarioRegistroDetalle"+index).css('display') != 'none'){
			$(".inventarioRegistroDetalle").hide();
			return;
		}
		$(".inventarioRegistroDetalle").hide();
		$("#inventarioRegistroDetalle"+index).show();
	};
});
