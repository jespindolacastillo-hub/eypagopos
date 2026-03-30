app.controller('movimientosRedController', function($scope, $location, $rootScope,DatecsPrinter,$printService,$q){

	$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

    $rootScope.direccion = $location.path();

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	};

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	function setDateZero(date){
		return date < 10 ? '0' + date : date;
	}

    //Función para obtener movimientos
    $scope.getMovimientosME = function(fechaInicio, fechaFin){
		var deferred = $q.defer();
		var failFunction = function(msg){
			console.log("Error getMovimientosME: " + msg);
			deferred.reject(msg);
		};

		var functionSuccess= function(paramEncripter){

			var fSuccess = function(contEncripter){

				var successTransaction = function(objService){

					var transactionSuccess = function(response){
						if(response && response != ""){
							let movimientosResp = JSON.parse(response);
							var arrayRows = null;
							if(Array.isArray(movimientosResp.movimientos))
								var arrayRows = movimientosResp.movimientos;
							else
								var arrayRows = [];

							deferred.resolve(arrayRows);
						}else{
							failFunction("Error en los parametros del servidor");
						}													
					};

					if(objService.response.error && objService.response.error != "false"){
					   failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
					} else {
					   desencriptarThread(objService.response.msg,transactionSuccess, failFunction, null, null, infoService.key);
					}
				}

				var request = {"request":
					{
					   "param" : $scope.param,
					   "cont" : contEncripter
					}
				};
				console.log("ConsultaSaldoBolsaFabricante",JSON.stringify(request));
				servicioPOSTConsultaMovimientosME(JSON.stringify(request), successTransaction, failFunction, "consultaMovimientosME",10000);
			};

			$scope.param = paramEncripter;

			var cont = 	{
				"transaccion": {
					"infoTransaccion": {
				  		"type":"BDR",
				  		"idTipoPago":5,
				  		"idTransSwitch": generateIdTransaction(infoService.idUsuarioOrigen)
					},
					"aliasUsuarioOrigen": infoService.alias,
					"fecha_inicial":setDateZero(fechaInicio.getDate())+"/"+setDateZero(fechaInicio.getMonth()+1)+"/"+setDateZero(fechaInicio.getFullYear()),
					"fecha_final":setDateZero(fechaFin.getDate())+"/"+setDateZero(fechaFin.getMonth()+1)+"/"+setDateZero(fechaFin.getFullYear())
				}
			}

			encriptarThread(JSON.stringify(cont),fSuccess,failFunction,null,null,infoService.key);
		};

		var param = {
			  "idUsuario" : parseInt(idTienda),
			  "idUsuarioOrigen":parseInt(infoService.idUsuarioOrigen),
			  "idDisp" : String(infoService.macAddress),
			  "idTransaction":String(generateIdTransaction(infoService.idUsuarioOrigen)),
			  "cifrado": true,
			  "idApp" : infoService.idAppMovil,
			  "appVersion" : infoService.versionApp,
			  "versionBD":String(versionComisiones),
			  "macAddress": String(infoService.macAddress)
		};
		encriptarThread(JSON.stringify(param),functionSuccess, failFunction,null,null,passphrase);
		return deferred.promise;
	};

	//Variable donde se almacenan los movimientos de bolsa de red
	$scope.movimientoBolsaRed = [];
	$scope.resumenBE = function (more){

		if(typeof $rootScope.tipoConsultaBolsa=="undefined"||$rootScope.tipoConsultaBolsa==null){
	      $rootScope.tipoConsultaBolsa=1;//TODO
	    }
		
		var f_start=new Date();
		var f_end=new Date();
		if(more){
			var fecha=$("ul#lista_edoCuenta_html").data("fecha");
			f_start=new Date(fecha);
			f_end=new Date(fecha);

			f_start.setDate(f_start.getDate() - 1);
			f_end.setDate(f_end.getDate() - 1);
		}else{
			if($("#fechaCuenta").val()!="" && $("#fechaCuenta").val()!= null){
				// f_start=new Date($("#fechaCuenta").val());
				// f_end=new Date($("#fechaCuenta").val());

				// f_start.setDate(f_start.getDate()+1);
				// f_end.setDate(f_end.getDate()+1);
                console.log('Entra 2');
                var fecha = $("#fechaCuenta").val().split('/');
				f_start=new Date(fecha[1] + '/' + fecha[0] + '/' + fecha[2]);
				f_end=new Date(fecha[1] + '/' + fecha[0] + '/' + fecha[2]);

                console.log(f_start, f_end);
			}
		}
		
		console.log("f_start",f_start);
		console.log("f_start",typeof f_start);
		$("ul#lista_edoCuenta_html").data("fecha",f_start.toString());

		console.log("resumenBE inicio",f_start);
		console.log("resumenBE fin",f_end);

		//console.log("resumenBE");
		var failFunction = function(msg){
			if(msg)
				$scope.messageShow(msg);
			//$scope.loadTableReport();
			$("#masCuenta").prop("disabled",false);
			$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> MOSTRAR DIA ANTERIOR");
		};
        var promise = $scope.getMovimientosME(f_start,f_end);
        promise.then(function(res) {
            if(!more){
                $scope.movimientoBolsaRed = [];
            }
            console.log('res' + res);
            if(res.length>0){
                $scope.movimientoBolsaRed = $scope.movimientoBolsaRed.concat(res);
            }else{
                $scope.movimientoBolsaRed = $scope.movimientoBolsaRed.concat([{
                    'error':true,
                    'fecha':setDateZero(f_start.getDate())+"/"+setDateZero(f_start.getMonth()+1)+"/"+setDateZero(f_start.getFullYear()),
                    'msg':"Sin movimientos"
                }]); 
            }
            if (!$scope.$$phase) $scope.$apply();
            // $scope.movimientoBolsaRed = [{id_Transaccion:123123,monto:1.37,fecha:'2021-02-22 18:31:17:777', saldoAnterior:0, saldoNuevo:1.37, nombre:'TELMEX', responseCode:'00', responseText:'Approved', fechaReverso:'', alias:'YAL-L21_01',referencia:'',carrier:'', app:'EyPago POS', idHijo: 82675,nombre_tienda:'Loreonline'},
            // {id_Transaccion:123124,monto:1.37,fecha:'2021-02-22 19:31:17:777', saldoAnterior:1.37, saldoNuevo:2.50, nombre:'TELMEX', responseCode:'00', responseText:'Approved', fechaReverso:'', alias:'YAL-L21_01',referencia:'',carrier:'', app:'EyPago POS', idHijo: 82675,nombre_tienda:'Loreonline'}];

            if (!$scope.$$phase) $scope.$apply();
            $("#masCuenta").prop("disabled",false);
			$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> MOSTRAR DIA ANTERIOR");
        },function(err) {
            if(!more){
                $scope.movimientoBolsaRed = [];
            }
            $scope.movimientoBolsaRed = $scope.movimientoBolsaRed.concat([{
                'error':true,
                'fecha':setDateZero(f_start.getDate())+"/"+setDateZero(f_start.getMonth()+1)+"/"+setDateZero(f_start.getFullYear()),
                // 'f_end': f_end,
                'msg':err
            }]);
            if (!$scope.$$phase) $scope.$apply();
            failFunction(err);
        });
	};

	/*
	* Obtener fecha de un string
	* Movimientos de red
	*/
	$scope.obtenerFecha = function(fechaString){
		let arrayFecha =fechaString.split(" ");
		return arrayFecha[0];
	}
	/*
	* Obtener hora de un string
	* Movimientos de red
	*/
	$scope.obtenerHora = function(fechaString)
	{
		let arrayFecha =fechaString.split(" ");
		return arrayFecha[1].substring(0,5);
	}


	$scope.formatDate = function(date, format){
        var fechaFormateada = "No se encontró formato";
        var anio = date.getFullYear();
        var mes = date.getMonth() + 1;
        if(mes<10){
            mes = "0" + mes;
        }
        var dia = date.getDate();
        if(dia<10){
            dia = "0" + dia;
        }
        var hora = date.getHours();
        if(hora<10){
            hora = "0" + hora;
        }
        var minutos = date.getMinutes();
        if(minutos<10){
            minutos = "0" + minutos;
        }
        var segundos = date.getSeconds();
        if(segundos<10){
            segundos = "0" + segundos;
        }
        var milisegundos;

        //Agregar cualquier formato
        switch(format){
            case "yyyy/mm/dd":{
                fechaFormateada = anio + "/" + mes + "/" + dia;
                break;
            }
            case "yyyy-mm-dd":{
                fechaFormateada = anio + "-" + mes + "-" + dia;
                break;
            }
            case "yyyy-mm-dd hh:mm:ss":{
                fechaFormateada = anio + "-" + mes + "-" + dia + " " + hora + ":" + minutos + ":" + segundos;
                break;
            }
            case "dd/mm/yyyy":{
                fechaFormateada = dia + "-" + mes + "-" + anio;
                break;
            }
        }

        return fechaFormateada;
    };


	function negocioReady(){

		dev_width = screen.width;
		dev_height = screen.height;
		var parent_container_height = dev_height - 80;
		$(".general-container").height(parent_container_height);
		$(".general-container").css("overflow", "scroll");
        window.addEventListener("orientationchange", function orientationChange(e) {
         	var orientation = "portrait";

         	if(window.orientation == -90 || window.orientation == 90){
	        	orientation = "landscape";
         	}

		 	$(".general-container").height(dev_height - 80);

     	}, true);

         $scope.resumenBE(false);

		$("#masCuenta").click(function(){
			if(!$("#masCuenta").prop("disabled")){
				$("#masCuenta").prop("disabled",true);
				$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
				setTimeout(function(){
					$scope.resumenBE(true);
				}, 100);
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
        console.log();
        $("#fechaFiltro").val($scope.formatDate(new Date((todayDate.getMonth()+1)+"/"+todayDate.getDate()+"/"+todayDate.getFullYear()), 'dd/mm/yyyy'));
	}

    $scope.changeDateFilter = function(){
        $("#masCuenta").prop("disabled",true);
        $("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
        $scope.resumenBE(false);
    }

	/**
     * Foormato montos
     */
    $scope.formatoMonto = function(monto){  
        monto=Math.round(parseFloat(monto) * 100) / 100;
        if(monto<0){
            monto*=-1;
            monto="-$"+monto;
        }else{
            monto="+$"+monto;
        }
        return monto
    }

	document.addEventListener("deviceready", negocioReady, false);
});
