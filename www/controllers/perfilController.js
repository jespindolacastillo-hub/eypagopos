var market;
var map;
'use strict';
app.controller('perfilController',
['$scope', '$location', '$rootScope', '$timeout','$s3Service', 'factoryExample', 'factoryDownload', 'factoryCatalog','mapService','$geolocation','$recursosVM','$Validate',
function($scope, $location, $rootScope, $timeout,$s3Service, factoryExample,factoryDownload, factoryCatalog,mapService,$geolocation,$recursosVM,$Validate) {

    $rootScope.device = null;

	$rootScope.backHeader=function(){
		window.location = "#home";
	}

	$rootScope.direccion = $location.path();

	/*Inicializacion de variables y funciones*/
	$scope.iniciar = function()
	{
    $scope.cargarGooogleMaps();
		$scope.pantallas = [];
		$scope.perfil = {};
		$scope.perfil.previewFoto=false;
		$scope.perfilStatus = 1;
		$scope.perfil.usuario = infoService.usuario;
		$scope.perfil.nombreTienda = $rootScope.nombreMacario;
		$scope.perfil.tipoNegocio = "";
		$scope.textoGuardarFinalizar = "GUARDAR";
		$scope.getPantallas();
		$scope.$geolocation = $geolocation;
		$scope.isPerfil = false;
		$scope.posicion = {};
		$scope.direccionTienda = {};
		$scope.viewMapa = true;
		$scope.buscarTipoNegocio();
		$scope.getLocationCompletar(
			function(data){
				$scope.obtenerDireccion(data);
				$scope.viewMapa = true;
			},
			function(data)
			{
				$scope.viewMapa = false;
			}
		);
	}

	$scope.iniciarComplementar = function()
	{
		$scope.textoGuardarFinalizar = "GUARDAR";
		$scope.$geolocation = $geolocation;
		$scope.perfil = {};
		$scope.posicion = {};
		$scope.perfil = {};
		$scope.perfil.previewFoto=false;
		$scope.perfilStatus = 1;
		$scope.isPerfil = false;
		$scope.direccionTienda = {};
		$scope.obtenerVersionUbicacion();
		$scope.pantallas = $rootScope.pantallasPendientes;
		$scope.viewMapa = true;
		$scope.pantallas = $scope.pantallas.sort(function (a, b){
							return (a.orden - b.orden)
						});
		var arrayIndexPantallas = [];
		if($rootScope.respuestasPantallas)
			arrayIndexPantallas = Object.keys($rootScope.respuestasPantallas);
		if(arrayIndexPantallas.length > 0)
		{
			$.each($scope.pantallas,function(index,value){
				if(arrayIndexPantallas.indexOf(value.path) != -1)
				{
					if(value.path == "bienvenidoPerfil")
					{
						$scope.llenarBienvenidoPerfil();
					}
					if(value.path == "ubicacion")
					{
						$scope.llenarUbicacion();
					}
				}
			});
			if(arrayIndexPantallas.indexOf("bienvenidoPerfil") == -1)
			{
				$scope.perfil.nombreTienda = $rootScope.nombreMacario;
				$scope.buscarTipoNegocio();
			}
			if(arrayIndexPantallas.indexOf("ubicacion") != -1)
			{
				$scope.mostrarPantalla(0);
			}
			else
			{
				$scope.getLocationCompletar(
					function(data){
						$scope.obtenerDireccion(data);
						$scope.mostrarPantalla(0);
						$scope.viewMapa = true;
					},
					function(data)
					{
						$scope.viewMapa = false;
						$scope.mostrarPantalla(0);
					}
				);
			}
		}
		else{
			$scope.iniciar();
		}
	}

	$scope.iniciarPerfil = function()
	{
		$scope.perfil = {};
		$scope.posicion = {};
		$scope.direccionTienda = {};
		$scope.serviceToken ={};
		$scope.serviceToken.token =0;
		$scope.isPerfil = true;
		$scope.buscarTipoNegocio();
		$scope.getPerfil();
		$scope.perfilStatus = 1;
	}

	$scope.recargaMapa = function()
	{
		$scope.getLocationCompletar(function(data){
			$scope.obtenerDireccion(data);
			$scope.viewMapa = true;
			if (!$scope.$$phase) $scope.$apply();
			$timeout(function() {
				$scope.inicializaMapa();
			}, 1500);
		},
		function(error){
			$scope.viewMapa = false;
			$scope.messageShow('<strong>¡Error!</strong> No se pudo encontrar la geolocalización');
		});
	}

	$scope.getLocationCompletar = function(callback=null,callbackError=null)
	{
		$geolocation.getCurrentPosition({maximumAge: 20000, timeout: 20000, enableHighAccuracy: true}).then(function(location) {

			$scope.posicion.latitud= $geolocation.position.coords.latitude;
			$scope.posicion.longitud= $geolocation.position.coords.longitude;
			if(typeof $scope.posicion.latitud != undefined && typeof $scope.posicion.longitud != undefined)
			{
				if (!$scope.$$phase) $scope.$apply();
				$.post( "https://maps.googleapis.com/maps/api/geocode/json?latlng="+$scope.posicion.latitud+","+$scope.posicion.longitud+"&key="+mapService.key, function( data ) {
					callback(data);
				});
			}
			else
			{
				console.log("La geolocalización es null");
				callbackError(error);
			}
		},
		function(error){
			console.log("Error al obtener geolocalización",error);
			callbackError(error);
		});
	}

	$scope.scrollTopInput = function(contenedor)
	{
		$('#scrollPerfil').animate({scrollTop:$('#content-'+contenedor).position().top}, 'slow');
	}

	$scope.getPantallas = function()
	{
		var refPantallas = firebase.database().ref("/configuraciones/EyPagoPos/perfiles");
		refPantallas.orderByChild("status").equalTo(1).once("value",function(snapshot){
			var pantallas = snapshot.val();
			pantallas = pantallas.sort(function (a, b){
							return (a.orden - b.orden)
						});

			$.each(pantallas,function(index,value){
				if(value)
					$scope.pantallas.push(value);
			});
			console.log("pantallas",$scope.pantallas);
			if (!$scope.$$phase) $scope.$apply();
			if($scope.pantallas.length > 0)
				$scope.mostrarPantalla(0);
			else
				$location.path("/home");
		});
	}

	$scope.getPerfil = function()
	{
		var refPantallas = firebase.database().ref("/perfiles/"+idTienda);
		refPantallas.once("value",function(snapshot){
			$scope.pantallas = snapshot.val();
			console.log("pantallas",$scope.pantallas);
            if ($scope.pantallas.general.fechaNacimiento) {
                let fechaNacimiento = $scope.pantallas.general.fechaNacimiento.split('-');
                $scope.perfil.fechaNacimiento = $recursosVM.formatDatetoString(new Date(fechaNacimiento[1]+'/'+fechaNacimiento[2]+'/'+fechaNacimiento[0]), "dd/mm/yyyy");
            }
            //Carga de calendario
            $('.datepicker').datepicker({
                autoclose: true,
                disableTouchKeyboard: true,
                language: "es",
                format: 'dd/mm/yyyy',
                setDate: $scope.perfil.fechaNacimiento
            });
            $("#fechaNacimiento").val($scope.perfil.fechaNacimiento);
            
			$scope.llenarPerfil();
		});
	}

	$scope.llenarPerfil = function()
	{
		if($scope.pantallas)
		{
			$.each($scope.pantallas,function(index,value){
				if(index == "bienvenidoPerfil")
				{
					$scope.llenarBienvenidoPerfil();
				}
				if(index == "ubicacion")
				{
					$scope.llenarUbicacion();
				}
				if(index == "general")
				{
					$scope.llenarGeneral();
				}
			});


			//Si no esta llena la ubicacion en perfil la genera
			if(!$scope.pantallas.ubicacion)
			{
				$scope.$geolocation = $geolocation;
				cordova.plugins.diagnostic.isLocationAvailable(function(available){
					if(available)
					{
						$scope.getLocationCompletar(
							function(data){
								$scope.viewMapa = true;
								$scope.obtenerDireccion(data);
							},
							function(error)
							{
								$scope.viewMapa = false;
							}
						);
					}
					else{
						$scope.posicion.latitud= 0;
						$scope.posicion.longitud= 0;
					}
				}, function(error){
					$scope.getLocationCompletar(
						function(data){
							$scope.viewMapa = true;
							$scope.obtenerDireccion(data);
						},
						function(error)
						{
							$scope.viewMapa = false;
						}
					);
				});
			}
			//Si no esta llena la ubicacion en perfil la genera
			if(!$scope.pantallas.general)
			{
				$scope.perfil.usuario = infoService.usuario;
			}
		}
		else
		{
			$scope.$geolocation = $geolocation;
			cordova.plugins.diagnostic.isLocationAvailable(function(available){
				if(available)
				{
					$scope.getLocationCompletar(
						function(data){
							$scope.viewMapa = true;
							$scope.obtenerDireccion(data);
						},
						function(error)
						{
							$scope.viewMapa = false;
						}
					);
				}
				else{
					$scope.posicion.latitud= 0;
					$scope.posicion.longitud= 0;
				}
			}, function(error){
				$scope.getLocationCompletar(
					function(data){
						$scope.viewMapa = true;
						$scope.obtenerDireccion(data);
					},
					function(error)
					{
						$scope.viewMapa = false;
					}
				);
			});
			$scope.perfil.usuario = infoService.usuario;
			$scope.perfil.nombreTienda = $rootScope.nombreMacario;
		}
		//Obtener versiones de Formularios Tipo 3
		$scope.obtenerVersionUbicacion();
		if (!$scope.$$phase) $scope.$apply();
	}

	$scope.guardarPerfil = function()
	{
		if($scope.perfil.correo && $scope.perfil.correo != "" && !$scope.validaCorreo($scope.perfil.correo)){
			$scope.messageShow('<strong>¡Error!</strong> ingrese un correo válido');
			return;
		}
		$( ".download_text" ).html( "Guardando información..." );
		$('#modalLoading').modal('show');

		$scope.guardarBienvenidoPerfil();
		$scope.guardarUbicacion();
		$scope.guardarGeneral();
		$timeout(function() {
			$scope.finalizarGuardado(true);
		}, 5000);
	}

	$scope.validaCorreo = function(email) {
		var re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
		return re.test(email);
	};

	$scope.validaLatLong = function(coordenada)
	{
				if (coordenada == 0 || coordenada == "" || coordenada == undefined || coordenada == "NaN")
			return true;
		else
			return false;
	}

	$scope.editarUbicacionPerfil = function()
	{
		if($scope.validaLatLong($scope.posicion.latitud)|| $scope.validaLatLong($scope.posicion.longitud))
		{
			cordova.plugins.diagnostic.isLocationAvailable(function(available){
				if(available || $rootScope.isTPV)
				{
					$scope.getLocationCompletar(
						function(data){
							$scope.obtenerDireccion(data);
							$('#mapaUbicacion').modal("show");
							$timeout(function() {
								$scope.inicializaMapa();
							}, 1500);
						},
						function(error)
						{
							$scope.messageShow('<strong>¡Error!</strong> No se pudo encontrar la geolocalización');
						}
					);
				}
				else{
					$("#modalSinGPS").modal("show");
				}
			}, function(error){
				$scope.getLocationCompletar(
					function(data){
						$scope.obtenerDireccion(data);
						$('#mapaUbicacion').modal("show");
						$timeout(function() {
							$scope.inicializaMapa();
						}, 1500);
					},
					function(error)
					{
						$scope.messageShow('<strong>¡Error!</strong> No se pudo encontrar la geolocalización');
					}
				);
			});
		}
		else{
			$('#mapaUbicacion').modal("show");
			$timeout(function() {
				$scope.inicializaMapa();
			}, 1500);
		}
	}

	$scope.activeServicePassword = function()
	{
		$('#cambioPassword').modal("show");
		$scope.servicePassword = {};
	}

	$scope.sendServicePassword = function()
	{
		if(!$scope.servicePassword.actual || $scope.servicePassword.actual.length < 5)
		{
			$scope.messageShow('<strong>¡Error!</strong> Contraseña actual incorrecto');
			return;
		}

		if(!$scope.servicePassword.nuevo || $scope.servicePassword.nuevo.length < 5)
		{
			$scope.messageShow('<strong>¡Error!</strong> Contraseña nueva incorrecto');
			return;
		}
		$( ".download_text" ).html( "Guardando información..." );
        $('#modalLoading').modal('show');

		var objectPapams = {
			"IdUsuario": infoService.idUsuarioOrigen,
			"IdDisp": infoService.macAddress,
			"idApp": idAppMovil,
			"IdOperacion": "8",
			"Cifrado": true,
			"AppVersion":versionApp
		};

		var objectCont = {
			"idTienda": idTienda,
			"type": "UPS",
			"valorAnterior": $scope.servicePassword.actual,
			"valorActual": $scope.servicePassword.nuevo
		};

		console.log("Obj Send Password",objectCont);

		var fSuccess = function(dataEncripted) {
			var objectRequestRegister = {
				"request": {
					"param": dataEncripted[0],
					"cont": dataEncripted[1],
					"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
				}
			};

			console.log("objectRequestRegister", objectRequestRegister);

			var successServicePassword = function(objService) {
				console.log("successServicePassword", objService);
				//Verificar error en el servicio
				if (objService.response.error && objService.response.error != "false") {
					$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.descripcionError);
					$('#cambioPassword').modal('hide');
					$('#modalLoading').modal('hide');
				} else {
					$('#cambioPassword').modal('hide');
					$('#modalLoading').modal('hide');
          let dataDevice=[];
					dataDevice[infoService.idUsuarioOrigen]=$recursosVM.formatDatetoString(new Date(),'yyyy-mm-dd hh:mm:ss');
					let dataSesion = {
						fechaCambioContrasenia:$recursosVM.formatDatetoString(new Date(),'yyyy-mm-dd'),
						appd00:{
							devices:dataDevice
						}
					}
					firebase.database().ref("Tiendas/"+idTienda+"/configuraciones/sesiones").update(dataSesion);
					$scope.messageShow("Contraseña modificada correctamente");
				} //Fin ELSE objService.response.error
			}; //Fin Function successService

			var failFunctionServerR = function(msg) {
				if (msg)
					$scope.messageShow(msg);
			};
			servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServicePassword, failFunctionServerR, "Cambio de Password");
		};

		var failFunction = function() {
			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
			$('#cambioPassword').modal('hide');
			$('#modalLoading').modal('hide');
		};

		encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
	}

	$scope.activeServiceToken = function()
	{
		$('#cambioCelular').modal("show");
		$scope.serviceToken = {};
		$scope.serviceToken.token = 0;

    if(!$scope.perfil.celular)
    {
      $scope.notPhone = true;
      $scope.serviceToken.actual = "";
    }
	}

	$scope.sendServiceToken = function(reenvio = false)
	{
		if(!$scope.notPhone & (!$scope.serviceToken.actual || String($scope.serviceToken.actual).length != 10 || !$Validate.isNumber($scope.serviceToken.actual,true,true)))
		{
			$scope.messageShow('<strong>¡Error!</strong> número actual incorrecto');
			return;
		}

		if(!$scope.serviceToken.nuevo || String($scope.serviceToken.nuevo).length != 10 || !$Validate.isNumber($scope.serviceToken.nuevo,true,true))
		{
			$scope.messageShow('<strong>¡Error!</strong> número nuevo incorrecto');
			return;
		}
		var objectPapams = {
			"IdUsuario": infoService.idUsuarioOrigen,
			"IdDisp": infoService.macAddress,
			"idApp": idAppMovil,
			"IdOperacion": "8",
			"Cifrado": true,
			"AppVersion":versionApp
		};

		var objectCont = {
			"idTienda": idTienda,
			"type": "UCT",
			"valorAnterior": $scope.serviceToken.actual,
			"valorActual": $scope.serviceToken.nuevo,
			"token": $scope.serviceToken.token,
		};

		console.log("Obj Send Password",objectCont);

		var fSuccess = function(dataEncripted) {
			var objectRequestRegister = {
				"request": {
					"param": dataEncripted[0],
					"cont": dataEncripted[1],
					"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
				}
			};

			console.log("objectRequestRegister", objectRequestRegister);

			var successServiceToken = function(objService) {
				console.log("successServicePassword", objService);
				//Verificar error en el servicio
				if(reenvio)
				{
					$scope.messageShow("El unos momentos reenviaremos tu código de activación");
				}
				if (objService.response.error && objService.response.error != "false") {
					$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
					$('#cambioCelular').modal('hide');
				} else {
					console.log("Token Service:",objService);
					$scope.serviceToken.token = objService.response.msg;
					$('#cambioCelular').modal('hide');
					$scope.serviceEditCelular();
				} //Fin ELSE objService.response.error
			}; //Fin Function successService

			var failFunctionServerToken = function(msg) {
				if (msg)
					$scope.messageShow(msg);
				$('#modalLoading').modal('hide');
			};
			servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServiceToken, failFunctionServerToken, "Obtener Token");
		};

		var failFunction = function() {
			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
			$('#cambioCelular').modal('hide');
		};

		encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
	}

	$scope.serviceEditCelular = function()
	{
		$('#verificacionSMS').modal("show");		
	}

	$scope.sendServiceCelular = function()
	{
		$( ".download_text" ).html( "Guardando información..." );
        $('#modalLoading').modal('show');

		var objectPapams = {
			"IdUsuario": infoService.idUsuarioOrigen,
			"IdDisp": infoService.macAddress,
			"idApp": idAppMovil,
			"IdOperacion": "8",
			"Cifrado": true,
			"AppVersion":versionApp
		};

		var objectCont = {
			"idTienda": idTienda,
			"type": "UCP",
			"valorAnterior": $scope.serviceToken.actual,
			"valorActual": $scope.serviceToken.nuevo,
			"token": $scope.serviceToken.token,
			"confirmacion": String($scope.serviceToken.codigo)
		};

		console.log("Obj Send Password",objectCont);

		var fSuccess = function(dataEncripted) {
			var objectRequestRegister = {
				"request": {
					"param": dataEncripted[0],
					"cont": dataEncripted[1],
					"@xmlns": "http://xml.netbeans.org/schema/entryEditRegistro"
				}
			};

			console.log("objectRequestRegister", objectRequestRegister);

			var successServiceCelular = function(objService) {
				console.log("successServicePassword", objService);
				//Verificar error en el servicio
				if (objService.response.error && objService.response.error != "false") {
					$scope.messageShow('<strong>¡Error ' + objService.response.idError + '!</strong> ' + objService.response.msg);
					$('#verificacionSMS').modal('hide');
					$('#modalLoading').modal('hide');
				} else {
					$('#verificacionSMS').modal('hide');
					$scope.perfil.celular = String($scope.serviceToken.nuevo);
					firebase.database().ref("perfiles/"+idTienda+"/general/celular").set(String($scope.serviceToken.nuevo));
					$scope.finalizarGuardado();
				} //Fin ELSE objService.response.error
			}; //Fin Function successService

			var failFunctionServerCelular = function(msg) {
				if (msg)
					$scope.messageShow(msg);
				$('#modalLoading').modal('hide');
			};
			servicioPOSTEditRegistro(JSON.stringify(objectRequestRegister), successServiceCelular, failFunctionServerCelular, "Obtener Token");
		};

		var failFunction = function() {
			$scope.messageShow('<strong>¡Error!</strong> No se logro procesar los datos.');
			$('#verificacionSMS').modal('hide');
			$('#modalLoading').modal('hide');
		};

		encriptarThread([JSON.stringify(objectPapams), JSON.stringify(objectCont)], fSuccess, failFunction);
	}

	$scope.mostrarPantalla = function(index)
	{
		var pantallaActual = $scope.pantallas[index];
    $scope.activeMasTarde = true;
		$scope.pointPantalla = index;
		console.log("index",index);
		console.log("pantallas",$scope.pantallas);
		console.log("pantalla Actual",$scope.pantallas[index]);
		if(index == ($scope.pantallas.length-1))
		{
			$scope.textoGuardarFinalizar="FINALIZAR";
		}
    if(pantallaActual.path == "bienvenidoPerfil")
    {
      $scope.activeMasTarde = false;
    }
		if (!$scope.$$phase) $scope.$apply();
		$(".pantallas").hide();
		$("#"+pantallaActual.path).show();

		if(pantallaActual.path == "ubicacion")
			$timeout(function() {
				$scope.inicializaMapa();
			}, 1500);
			// google.maps.event.trigger(map, 'resize');
	}

	$scope.abriCamara = function()
	{
		if($rootScope.isTPV){
			$("#modal-descargarApp").modal("show");
			return;
		}
    cordova.plugins.diagnostic.requestCameraAuthorization(function(status){
  		var options = {
        quality: 100,
        destinationType: Camera.DestinationType.FILE_URI,
        sourceType: Camera.PictureSourceType.CAMERA,
        mediaType: Camera.MediaType.CAMERA,
        encodingType: Camera.EncodingType.JPEG,
        // targetWidth: 1080,
        // targetHeight: 1920,
        saveToPhotoAlbum: false,
        correctOrientation: true
      };
      try{
  			navigator.camera.getPicture(onSuccess, onFail, options);

  			function onSuccess(imageData) {
  				plugins.crop(function success (data) {
  					console.log(data);
  					$s3Service.url2Base64(data,$scope.cargarFotoPerfil);
  				},
  				function fail () {

  				}, imageData, {quality:100,keepingAspectRatio:true,correctOrientation: true});
  			}

  			function onFail(message) {
  				$scope.errorShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
  			}
      }catch(err){
        console.log("·errr",err);
      }
    }, function(){
        $scope.messageShow("Lo sentimos, la cámara de Android ha encontrado un problema. Intente dar permisos en Ajustes > Aplicaciones > AppD00 > Permisos.");
    });
	}

	$scope.cargarFotoPerfil = function(file)
	{
		$scope.perfil.fileFoto = file;
		$scope.perfil.styleFotoPerfil={'background-image':'url("'+file+'")'};
		$scope.perfil.previewFoto=true;
		$scope.$apply();
	}

	$scope.solicitarDescargaApp = function()
	{
		$recursosVM.modalDescargaApp($scope.numeroDescargaApp,function(){
			$("#modal-descargarApp").modal("hide");
		});
	}

	$scope.guardarDatos = function()
	{
		$( ".download_text" ).html( "Guardando información..." );
        $('#modalLoading').modal('show');

		var pantallaActual = $scope.pantallas[$scope.pointPantalla];

		if(pantallaActual.path == "bienvenidoPerfil")
			$scope.guardarBienvenidoPerfil();
		if(pantallaActual.path == "ubicacion")
			$scope.guardarUbicacion();
	}

	/*Llenas datos de las pantallas*/
	$scope.llenarBienvenidoPerfil = function()
	{
		var respuesta = {};
		if($scope.isPerfil)
			respuesta = $scope.pantallas.bienvenidoPerfil;
		else
			respuesta = $rootScope.respuestasPantallas.bienvenidoPerfil;

		if(respuesta.fotoPerfil && respuesta.fotoPerfil != "")
		{
			$scope.perfil.previewFoto = true;
			$scope.perfil.styleFotoPerfil = {'background-image':'url("'+respuesta.fotoPerfil+'")'};
		}
		else
		{
			$scope.perfil.previewFoto = false;
		}

		$scope.perfil.nombreTienda = (respuesta.nombreTienda)?respuesta.nombreTienda:"";
		var tipoNegocio = (respuesta.idTipoNegocio)?respuesta.idTipoNegocio:"";
		if(tipoNegocio == 'otro')
			$scope.perfil.tipoNegocioOtro = respuesta.tipoNegocio;
		$scope.buscarTipoNegocio(tipoNegocio);
		$scope.perfil.fotoPerfil = (respuesta.fotoPerfil)?respuesta.fotoPerfil:"";
		if (!$scope.$$phase) $scope.$apply();
	}


	$scope.llenarUbicacion = function()
	{
		var respuesta = {};
		if($scope.isPerfil)
			respuesta = $scope.pantallas.ubicacion;
		else
			respuesta = $rootScope.respuestasPantallas.ubicacion;

		$scope.direccionTienda.calle 		= (respuesta.calle)?respuesta.calle:"";
		$scope.direccionTienda.ciudad 		= (respuesta.ciudad)?respuesta.ciudad:"";
		$scope.direccionTienda.colonia 		= (respuesta.colonia)?respuesta.colonia:"";
		$scope.direccionTienda.cp 			= (respuesta.cp)?parseInt(respuesta.cp):"";
		$scope.direccionTienda.estado 		= (respuesta.estado)?respuesta.estado:"";
		$scope.posicion.latitud 			= (respuesta.latitud)?parseFloat(respuesta.latitud):"";
		$scope.posicion.longitud 			= (respuesta.longitud)?parseFloat(respuesta.longitud):"";
		$scope.direccionTienda.municipio 	= (respuesta.municipio)?respuesta.municipio:"";
		$scope.direccionTienda.numeroExt 	= (respuesta.numeroExt)?respuesta.numeroExt:(respuesta.numero)?respuesta.numero:"";
		$scope.direccionTienda.numeroInt 	= (respuesta.numeroInt)?respuesta.numeroInt:"";

		if (!$scope.$$phase) $scope.$apply();
	}

	$scope.obtenerVersionUbicacion = function()
	{
		var refVersion = firebase.database().ref("/configuraciones/EyPagoPos/perfiles");
		refVersion.orderByChild("path").equalTo("ubicacion").once("value",function(snapshot){
			var ubicacionPantalla = snapshot.val();
			console.log("version ubicacion",ubicacionPantalla);
			var arrayUbicacion = [];
			$.each(ubicacionPantalla,function(index,value){
				if(value)
					arrayUbicacion.push(value);
			});
			$scope.direccionTienda.version = arrayUbicacion[0].version
		});
	}

	$scope.llenarGeneral = function()
	{
		var respuesta = {};
		if($scope.isPerfil)
			respuesta = $scope.pantallas.general;
		var fechaNac = [];
    console.log("Datos General Perfil:", respuesta);
    if(respuesta.fechaNacimiento)
     fechaNac = respuesta.fechaNacimiento.split("-");
		$scope.perfil.usuario 			= (respuesta.usuario)?respuesta.usuario:infoService.usuario;
		$scope.perfil.password 			= "123456";
		$scope.perfil.celular 			= (respuesta.celular)?respuesta.celular:"";
		$scope.perfil.correo 			= (respuesta.correo)?respuesta.correo:"";
		$scope.perfil.nombre 			= (respuesta.nombre)?respuesta.nombre:"";
		$scope.perfil.paterno 			= (respuesta.paterno)?respuesta.paterno:"";
		$scope.perfil.materno 			= (respuesta.materno)?respuesta.materno:"";
		$scope.perfil.fechaNacimiento 	= (respuesta.fechaNacimiento)?new Date(fechaNac[0],fechaNac[1],fechaNac[2]):"";
		$scope.perfil.genero 			= (respuesta.genero)?respuesta.genero:"";
    $scope.perfil.latitud_registro = (respuesta.latitud_registro)?respuesta.latitud_registro:"";
    $scope.perfil.longitud_registro = (respuesta.latitud_registro)?respuesta.longitud_registro:"";
    if(respuesta.bonificacion)
      $scope.perfil.bonificacion = respuesta.bonificacion;
	}


	/*Agregar el guardado de las pantallas*/
	$scope.guardarBienvenidoPerfil = function()
	{
		if($scope.perfil.nombreTienda == "" || typeof $scope.perfil.nombreTienda === undefined){
			$('#modalLoading').modal('hide');
			$scope.messageShow("<strong>¡Ups! </strong>El nombre Tienda es obligatorio");
			return;
		}
		if(!$scope.isPerfil && ($scope.perfil.tipoNegocio.idNegocio == "" || typeof $scope.perfil.tipoNegocio === undefined)){
			$('#modalLoading').modal('hide');
			$scope.messageShow("<strong>¡Ups! </strong>El tipo de negocio es obligatorio");
			return;
		}

		if(!$scope.isPerfil && ($scope.perfil.tipoNegocio.idNegocio == "otro" && ($scope.perfil.tipoNegocioOtro == "" || $scope.perfil.tipoNegocioOtro=== undefined))){
			$('#modalLoading').modal('hide');
			$scope.messageShow("<strong>¡Ups! </strong>Ingresa tu tipo de negocio");
			return;
		}
		console.log("Perfil a guardar",$scope.perfil);
		if($scope.perfil.fileFoto)
		{
			var tipoNegocio = "";
			if($scope.perfil.tipoNegocio.idNegocio != "otro")
			{
				tipoNegocio = $scope.perfil.tipoNegocio.value;
			}
			else
			{
				tipoNegocio = $scope.perfil.tipoNegocioOtro;
			}
			let fileName = $recursosVM.getNameFile() + '.png';
			$s3Service.uploadBase64($scope.perfil.fileFoto,'image/png','fotoPerfil',function(pathS3){
				var obj = {
					'nombreTienda':	$scope.perfil.nombreTienda,
					'fotoPerfil':	pathS3,
					'tipoNegocio':	tipoNegocio,
					'idTipoNegocio':$scope.perfil.tipoNegocio.idNegocio
				}
				$rootScope.updateNombreMacario($scope.perfil.nombreTienda);
				firebase.database().ref("perfiles/"+idTienda+"/bienvenidoPerfil").set(obj);
				//Event Urban
				eventUrbanAirShip("tieneFoto",1);
				eventUrbanAirShip("tipoNegocio",$scope.perfil.tipoNegocio.idNegocio);

				if(!$scope.isPerfil)
					$scope.finalizarGuardado();
			},function(error){
				console.log("Error al subir S3",error);
				var obj = {
					'nombreTienda':	$scope.perfil.nombreTienda,
					'tipoNegocio':	tipoNegocio,
					'idTipoNegocio':$scope.perfil.tipoNegocio.idNegocio
				}
				$rootScope.updateNombreMacario($scope.perfil.nombreTienda);
				firebase.database().ref("perfiles/"+idTienda+"/bienvenidoPerfil").set(obj);
				//Event Urban
				eventUrbanAirShip("tieneFoto",0);
				eventUrbanAirShip("tipoNegocio",tipoNegocio);
				if(!$scope.isPerfil)
					$scope.finalizarGuardado();
			},1,fileName);
		}
		else{
			var obj = {};
			obj.nombreTienda = $scope.perfil.nombreTienda;
			if($scope.perfil.tipoNegocio.idNegocio != "" || typeof $scope.perfil.tipoNegocio != undefined)
			{
				if($scope.perfil.tipoNegocio.idNegocio != "otro")
				{
					tipoNegocio = $scope.perfil.tipoNegocio.value;
					idTipoNegocio = $scope.perfil.tipoNegocio.idNegocio;
				}
				else
				{
					tipoNegocio = $scope.perfil.tipoNegocioOtro;
					idTipoNegocio = $scope.perfil.tipoNegocio.idNegocio;
				}
				obj.tipoNegocio = tipoNegocio;
				obj.idTipoNegocio = idTipoNegocio;
			}

			if($scope.perfil.fotoPerfil)
			{
				obj.fotoPerfil = $scope.perfil.fotoPerfil;
			}
			$rootScope.updateNombreMacario($scope.perfil.nombreTienda);
			firebase.database().ref("perfiles/"+idTienda+"/bienvenidoPerfil").set(obj);
			if(!$scope.isPerfil)
				$scope.finalizarGuardado();
		}
	}

	$scope.getTipoNegocio = function(num)
	{
		$.each($scope.tipoNegocios,function(index,data){
			if(data.id == num)
				tipoNegocio = data.value;
		});

		return tipoNegocio;
	}

	$scope.guardarUbicacion = function()
	{
		if($scope.direccionTienda.calle!="" && $scope.direccionTienda.ciudad!="" && $scope.direccionTienda.colonia!="" && $scope.direccionTienda.estado!="")
		{
			if($scope.direccionTienda.estado)
			{
				//Event Urban
				// eventUrbanAirShip("estado",$scope.direccionTienda.estado);
        addTagUrbanAirShip($scope.direccionTienda.estado);
			}
			if($scope.direccionTienda.ciudad)
			{
				//Event Urban
				// eventUrbanAirShip("ciudad",$scope.direccionTienda.ciudad);
        addTagUrbanAirShip($scope.direccionTienda.estado);

			}

			if(!$scope.posicion.latitud || $scope.posicion.latitud === undefined)
					$scope.posicion.latitud = "";
			if(!$scope.posicion.longitud || $scope.posicion.longitud === undefined)
					$scope.posicion.longitud = "";

			var obj = {
				'version'	:	($scope.direccionTienda.version)?$scope.direccionTienda.version:0,
				'calle'		:	($scope.direccionTienda.calle)?$scope.direccionTienda.calle:"",
				'ciudad'	:	($scope.direccionTienda.ciudad)?$scope.direccionTienda.ciudad:"",
				'colonia'	:	($scope.direccionTienda.colonia)?$scope.direccionTienda.colonia:"",
				'cp'		:	($scope.direccionTienda.cp)?String($scope.direccionTienda.cp):"",
				'estado'	:	($scope.direccionTienda.estado)?$scope.direccionTienda.estado:"",
				'latitud'	:	String($scope.posicion.latitud),
				'longitud'	:	String($scope.posicion.longitud),
				'municipio'	:	($scope.direccionTienda.municipio)?$scope.direccionTienda.municipio:"",
				'numero'	:	($scope.direccionTienda.numeroExt)?String($scope.direccionTienda.numeroExt):"0",
				'numeroInt'	:	($scope.direccionTienda.numeroInt)?String($scope.direccionTienda.numeroInt):"0"
			}
			firebase.database().ref("perfiles/"+idTienda+"/ubicacion").set(obj);
		}
			if(!$scope.isPerfil)
				$scope.finalizarGuardado();
	}

	$scope.guardarGeneral = function()
	{
		if($scope.perfil.nombre==="" && $scope.perfil.paterno==="")
			$scope.perfilStatus = 3;
		fechaNac = "";
		if($scope.perfil.fechaNacimiento && (typeof $scope.perfil.fechaNacimiento === "string")){
            let fechaNacimiento = $scope.perfil.fechaNacimiento.split('/');
            fechaNac = $recursosVM.formatDatetoString(new Date(fechaNacimiento[1]+'-'+fechaNacimiento[0]+'-'+fechaNacimiento[2]), "yyyy-mm-dd");
		}else if($scope.perfil.fechaNacimiento && $scope.perfil.fechaNacimiento instanceof Date){
			fechaNac = $recursosVM.formatDatetoString($scope.perfil.fechaNacimiento, "yyyy-mm-dd",false);
		}
		var obj = {
			'usuario'			:	($scope.perfil.usuario)?$scope.perfil.usuario:infoService.usuario,
			'celular'			:	($scope.perfil.celular)?$scope.perfil.celular:"",
			'correo'			:	($scope.perfil.correo)?$scope.perfil.correo:"",
			'nombre'			:	($scope.perfil.nombre)?$scope.perfil.nombre:"",
			'paterno'			:	($scope.perfil.paterno)?$scope.perfil.paterno:"",
			'materno'			:	($scope.perfil.materno)?$scope.perfil.materno:"",
			'genero'			:	($scope.perfil.genero)?$scope.perfil.genero:"",
      'latitud_registro' : ($scope.perfil.latitud_registro)?$scope.perfil.latitud_registro:"",
      'longitud_registro' : ($scope.perfil.latitud_registro)?$scope.perfil.longitud_registro:"",
			'fechaNacimiento'	:	fechaNac,
		}
    if($scope.perfil.bonificacion)
      obj.bonificacion = $scope.perfil.bonificacion;
		firebase.database().ref("perfiles/"+idTienda+"/general").set(obj);
		if(!$scope.isPerfil)
			$scope.finalizarGuardado();
	}

	$scope.finalizarGuardado = function(closePerfil = false)
	{
		if($scope.isPerfil)
		{
			firebase.database().ref("perfiles/"+idTienda+"/status").set($scope.perfilStatus);
			$('#modalLoading').modal('hide');
			if (!$scope.$$phase) $scope.$apply();
			$scope.messageShow("Los datos han sido modificados exitosamente!!");
			if(closePerfil)
			$timeout(function(){
				$scope.backHeaderPerfil();
			},1000);
		}
		else
		{
			if($scope.pointPantalla == ($scope.pantallas.length-1))
			{
				firebase.database().ref("perfiles/"+idTienda+"/status").set(1);
				console.log("pasa a home");
				$('#modalLoading').modal('hide');
				$location.path("/home");
				if (!$scope.$$phase) $scope.$apply();
			}
			else
			{
				$scope.mostrarPantalla($scope.pointPantalla+1);
				$('#modalLoading').modal('hide');
			}
		}
	}

	$scope.obtenerDireccion = function(data)
	{
		if(data.status === "OK")
		{
			var direccion = data.results[0].address_components
			console.log("Array Direccion",direccion);
			$.each(direccion,function(index,value){
				if(value.types.indexOf("street_number") != -1)
				{
					var numeros = value.long_name.split('_');

					$scope.direccionTienda.numeroExt = numeros[0];

					if(numeros.length > 1)
					{
						$scope.direccionTienda.numeroInt = numeros[1];
					}
					else
					{
						$scope.direccionTienda.numeroInt = "";
					}
				}

				if(value.types.indexOf("route")  != -1)
				{
					$scope.direccionTienda.calle = value.long_name;
				}

				if(value.types.indexOf("sublocality_level_1")  != -1)
				{
					$scope.direccionTienda.colonia = value.long_name;
				}

				if(value.types.indexOf("locality")  != -1)
				{
					$scope.direccionTienda.ciudad = value.long_name;
				}

				if(value.types.indexOf("administrative_area_level_2")  != -1)
				{
					$scope.direccionTienda.municipio = value.long_name;
				}

				if(value.types.indexOf("administrative_area_level_1")  != -1)
				{
					$scope.direccionTienda.estado = value.long_name;
					$scope.direccionTienda.estadoShort = value.short_name;
				}

				if(value.types.indexOf("postal_code")  != -1)
				{
					$scope.direccionTienda.cp = parseInt(value.long_name);
				}
			});
			if (!$scope.$$phase) $scope.$apply();
			console.log("Direccion",$scope.direccionTienda);
		}
	}

	$scope.inicializaMapa = function ()
	{
		var mapaDiv=$("#map");
        mapaDiv.empty();
		var myLatlng = new google.maps.LatLng($scope.posicion.latitud,$scope.posicion.longitud);
		var myOptions = {
			zoom: 15,
			center: myLatlng,
			zoomControl: true,
			scaleControl: true,
			fullscreenControl: true,
			mapTypeControl:false
		}
		map = new google.maps.Map(
				document.getElementById('map'), myOptions);

		var icon = {
			url: "./img/perfil/selector_map.svg", // url
			scaledSize: new google.maps.Size(50, 50), // scaled size
			origin: new google.maps.Point(0,0), // origin
			anchor: new google.maps.Point(25,50) // anchor
		};

		marker = new google.maps.Marker({
			map: map,
			draggable: true,
			animation: google.maps.Animation.DROP,
			position: myLatlng,
			icon:icon,
		});
		marker.addListener('dragend', $scope.ubicarTienda);
	}

	$scope.ubicarTienda = function(event)
	{
		$scope.posicion.latitud = event.latLng.lat();
		$scope.posicion.longitud = event.latLng.lng();
		$.post( "https://maps.googleapis.com/maps/api/geocode/json?latlng="+$scope.posicion.latitud+","+$scope.posicion.longitud+"&key="+mapService.key, function( data ) {
			$scope.obtenerDireccion(data);
		});
	}

  $scope.buscarTipoNegocio = function(tipoNegocio = "")
	{
		var refPantallas = firebase.database().ref("/catalogos/tipoNegocioAppD00");
		refPantallas.orderByChild("prioridad").once("value",function(snapshot){
			$scope.tipoNegocios = [];
			$scope.tipoNegocios.push({"value":"Selecciona Tipo Negocio","idNegocio":""});
			snapshot.forEach(function(child) {
				let tipoNeg = child.val();
				$scope.tipoNegocios.push({"value":tipoNeg.nombre,"idNegocio":child.key});
			});
			$scope.tipoNegocios.push({"value":"Otro","idNegocio":"otro"});

      if (!$scope.$$phase) $scope.$apply();
      
			$.each($scope.tipoNegocios,function(index,data){
				if(data.idNegocio == tipoNegocio)
					selectTipoNegocio = data;
			});
			$scope.perfil.tipoNegocio = selectTipoNegocio;

      if (!$scope.$$phase) $scope.$apply();
		});
	}

	$scope.masTarde = function()
	{
		$location.path("/home");
	}

	$scope.backHeaderPerfil = function()
	{
		$location.path($rootScope.backLastPath);
	}

	if($location.path() == "/perfilRegistro")
	{
		if($rootScope.perfilPendiente)
			$scope.iniciarComplementar();
		else
			$scope.iniciar();
	}
	if($location.path() === "/perfil")
	{
		$scope.iniciarPerfil();
	}

	$scope.availableGPS = function()
	{
		cordova.plugins.diagnostic.switchToLocationSettings();
		$("#modalSinGPS").modal("hide");
	}

	$scope.sincronizacionPendiente=0;
	getPendientes();
	function getPendientes(){
		$('#modalLoading').modal('show');
		setTimeout(function(){
			dbSql.selectRows("Synchronization",[" * "],"",[],function(tx,rx){
				$scope.sincronizacionPendiente=rx.rows.length;
				$('#modalLoading').modal('hide');
			});
		},200);
	}

	$scope.sincronizarPendientes=function(){
		if($rootScope.networkStatusConnection){
			$('#modalLoading').modal('show');
			setTimeout(function(){
				$scope.sendInventory(getPendientes);
				$scope.sendSaleProcess(getPendientes);
			},200);
		}else{
			toast("Verifique su conexión",2000);
		}
	}
}]);
