app.controller('movimientosBolsaController', function($scope, $location, $rootScope){

   //onBackPressed
   $rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

	$rootScope.direccion = $location.path();
    $rootScope.$apply();

/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	};

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");



	/////////////
	//Reporte de Bolsa Electronica.
	////////////

	function setDateZero(date){
		return date < 10 ? '0' + date : date;
	}

	//console.log('direccion', $location.path());
	if ($location.path() === '/mi-negocio-mosaico') {
		$scope.downloadSalesInventory(true);
	}

	$scope.resumenBE = function (more){

		console.log("resumenBE");
		var f_start=new Date();
		var f_end=new Date();
		if(more){
			var fecha=$("ul#lista_edoCuenta").data("fecha");
			f_start=new Date(fecha);
			f_end=new Date(fecha);

			f_start.setDate(f_start.getDate() - 1);
			f_end.setDate(f_end.getDate() - 1);
		}else{
			if($("#fechaCuenta").val()!=""){
				f_start=new Date($("#fechaCuenta").val());
				f_end=new Date($("#fechaCuenta").val());

				f_start.setDate(f_start.getDate()+1);
				f_end.setDate(f_end.getDate()+1);
			}
		}
		//f_end.setDate(f_end.getDate()+1);
		$("ul#lista_edoCuenta").data("fecha",f_start.toISOString());

		console.log("resumenBE inicio",f_start);
		console.log("resumenBE fin",f_end);

		//console.log("resumenBE");
		var failFunction = function(msg){
			if(msg)
				$scope.messageShow(msg);
			//$scope.loadTableReport();
			$("#masCuenta").prop("disabled",false);
			$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> Mostrar d&iacute;a anterior");
		};


		var functionParam = function(param){
			// if(param != null ){
			var checksum = getChecksum();
			var xml = "<?xml version='1.0' encoding='UTF-8' ?>"+
						"<rep_mov_be type=\"BDR\" idTransSwitch=\""+generateIdTransaction(infoService.idUsuarioOrigen)+"\" idUsuarioOrigen=\""+infoService.idUsuarioOrigen+"\" aliasUsuarioOrigen=\""+infoService.alias+"\"  idTiendaVM=\""+idTienda+"\" >"+
						"<tipo>1</tipo>"+
						"<fecha_inicial>"+setDateZero(f_start.getDate())+"/"+setDateZero(f_start.getMonth()+1)+"/"+setDateZero(f_start.getFullYear())+"</fecha_inicial>"+
						"<fecha_final>"+setDateZero(f_end.getDate())+"/"+setDateZero(f_end.getMonth()+1)+"/"+setDateZero(f_end.getFullYear())+"</fecha_final>"+
					"</rep_mov_be>";
			var cont = {
				"tienda":parseInt(infoService.idTienda),
				"msg":xml
			};
			var infoObject = {};
				infoObject.param = param;
				infoObject.checksum = checksum;
				infoObject.failFunction = failFunction;

			console.log("resumenBE cont",cont);
			var fSuccess = function(contEncripter, info){


				var requestTA = {"request":
									{
										 "param" : info.param,
										 "cont" : contEncripter,
										 "checksum": info.checksum,
									 	 "@xmlns":"http://xml.netbeans.org/schema/entryAppD00TranslSchema"
									 }
							};

				console.log("resumenBE requestTA",requestTA);
				//$("#lista_edoCuenta").append(requestTA);

				var successReportTA = function(respService){
					//console.log("respService",respService);

					//$("#lista_edoCuenta").append(respService);
					var x2js = new X2JS();
					var objService = JSON.parse(x2js.xml_str2json(respService).response);//JSON.parse(JSON.stringify(x2js.xml_str2json(new XMLSerializer().serializeToString(resp))));
					//console.log("objService",objService, infoService.key);
					if(objService.response.error && objService.response.error != "false"){
						alert("¡Error "+objService.response.idError+"! "+objService.response.descripcionError);
					}else{
						var fSuccessD = function(respMsgDese, infoD){

							var respXml = respMsgDese;
							//console.log("respXml",respXml);
							var registroResp = x2js.xml_str2json(respXml).response;
							if(registroResp.Approved == "false"){
								alert("¡Error! "+descripcionError);
							}else{
								var arrayRows = null;
								if(Array.isArray(registroResp.movimiento))
									var arrayRows = registroResp.movimiento;
								else
									var arrayRows = new Array(registroResp.movimiento);

								console.log("resumenBE res",arrayRows);

								if(!more){
									$("#lista_edoCuenta").empty();
								}
								$.get("includes/mi-negocio/movimiento_bolsa.html",function(htmlOriginal){
									//console.log(htmlOriginal);
									var i=0;
									var contadorAux=0;


									$.each(arrayRows.reverse(),function(){
										try{
											var html=""+htmlOriginal;
											var aux=this.fecha.split(" ");
											this.id=i;
											this.fecha=aux[0];
											this.hora=aux[1].substring(0,5);
											this.monto=Math.round(parseFloat(this.monto) * 100) / 100;
											if(this.monto<0){
												this.monto*=-1;
												this.clase="red";
												this.monto="-$"+this.monto;
											}else{
												this.clase="green";
												this.monto="+$"+this.monto;
											}
											this.saldoAnterior=Math.round(parseFloat(this.saldoAnterior) * 100) / 100;
											this.saldoNuevo=Math.round(parseFloat(this.saldoNuevo) * 100) / 100;

											if(this.nombre=="Consulta Saldo Administrativa Bolsa"){
												this.display="style='display:none;'";
											}else{
												this.display="";
												contadorAux++;
											}
											console.log("resumenBE obj",this);
											$.each(this,function(key,value){
												var regExp=new RegExp("{"+key+"}","g");
												html=html.replace(regExp,value);
												html = html.replace('{proyect}',$rootScope.proyect);
											});
											$("#lista_edoCuenta").append(html);
										}catch(err){}
										i++;
									});
									if(contadorAux==0){
										$("#lista_edoCuenta").append("<li class='list' style='background-color:#D8D9DD;'><i class='fa fa-exclamation-circle' aria-hidden='true'></i> No hay movimientos para el dia <b>"+f_start.getDate()+"/"+(parseInt(f_start.getMonth())+1)+"/"+f_start.getFullYear()+"</b></li>");
									}
								});

							}

						}//Fin fSuccessD

						var infoObjectD = {};
						desencriptarThread(objService.response.msg,fSuccessD, info.failFunction, infoObjectD, objService.response.checksum, infoService.key);


					}//Fin else
					$("#masCuenta").prop("disabled",false);
					$("#masCuenta").html("<i class='fa fa-plus-circle' aria-hidden='true'></i> Mostrar d&iacute;a anterior");
				};//Fin successReportTA

				servicioPOST("transaccion","request="+JSON.stringify(requestTA),successReportTA,failFunction,"Movimientos de Bolsa");

			}//Fin fsuccess
			encriptarThread(JSON.stringify(cont),fSuccess, failFunction, infoObject, checksum, infoService.key);

        }//fin functionparam
        getNewParamServiceThread(failFunction, functionParam);
	};

	function negocioReady(){

		// setTimeout(function(){
		// 	if(firstSynced)
		// 		$scope.messageShow(" <strong>¡Ups! </strong> La información no esta completa, aun se esta sincronizando.", 4500);
		// },750);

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



     	console.log("MI NEGOCIO READY");
     	var configJSON = {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label:"",
                    data: [],
                    borderColor : "rgba(43, 94, 175,.4)",
            		backgroundColor : "rgba(43, 94, 175,.4)",
            		pointBorderColor : "rgba(43, 94, 175,1)",
					pointBackgroundColor : "rgba(43, 94, 175,1)"
                }]
            },
            options: {
            	legend:{
            		display:false
            	},
            	title:{
            		position:"bottom"
            	},
            	defaultFontSize: 10,
                responsive: true,

                tooltips: {
                    mode: 'label',
                    callbacks: {
                    }
                },
                hover: {
                    mode: 'dataset'
                },
                scales:{
                	xAxes:[
                		{
                			gridLines:{
                				linwWidth:0//Oculta grid
                			},
                			ticks:{
                				maxRotation:0,
                				minRotation:0,
                				padding:5,
                				fontSize:10
                			}
                		}
                	],
                	yAxes:[
	                	{
	                		/*gridLines:{
                				display:false//Oculta grid
                			},*/
	                		ticks:{
	                			beginAtZero:true,
	                			padding:5,
                				fontSize:10
	                		}
	                	}
                	]
                }
            }
        };
        var configStr=JSON.stringify(configJSON);

		console.log("inicializando graficas");
        setTimeout(function(){
        	$.each($scope.configGraficas,function(key,value){
	        	$scope.configGraficas[key]=$.extend({}, JSON.parse(configStr));
	        	console.log("key",key);
	        	console.log("$scope.configGraficas",$scope.configGraficas[key]);
	        	if(key=="ingresos"||key=="ticketPromedio"){
	        		$scope.configGraficas[key].options.scales.yAxes[0].ticks.userCallback=function(tick) {
			        	return "$"+tick.toString();
			        };
				}
	        	var ctx = document.getElementById("grafica-"+key).getContext("2d");
	            window[key] = new Chart(ctx, $scope.configGraficas[key]);
	        });
     		$scope.infoMiNegocio("hoy");
     	},500);
     	setTimeout(function(){
     		$scope.infoActividad(false);
     		$("#general-container_negocio_panel-body").scroll($scope.infoActividad);
     	},1000);
     	setTimeout(function(){
     		$scope.resumenBE(false);
     		$('#fechaCuenta').change(function(){
     			$("#lista_edoCuenta").empty();
     			$("#masCuenta").prop("disabled",true);
				$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
				setTimeout(function(){
					$scope.resumenBE(false);
				}, 100);
     		});
     	},2000);

     	/*$('.input-daterange input').each(function() {
		    $(this).datepicker({language:"es"});
		});*/


		$("#masCuenta").click(function(){
			if(!$("#masCuenta").prop("disabled")){
				$("#masCuenta").prop("disabled",true);
				$("#masCuenta").html("<i class='fa fa-spinner' aria-hidden='true'></i> Cargando ...");
				setTimeout(function(){
					$scope.resumenBE(true);
				}, 100);
			}
		});
	}

	document.addEventListener("deviceready", negocioReady, false);

	$rootScope.direccion = $location.path();

	$scope.seccion = 'reportes';
	$scope.opcion = 'registrados';

	$scope.modalNuevoUsuario = function() {
		$('#nuevo-usuario-modal').modal('show');
	}

	$scope.cerrarModalNuevo = function() {
		$('#nuevo-usuario-modal').modal('hide');
	}

	$scope.modalDetalle = function() {
		$('#modal-detalle').modal('show');
	}

	$scope.modalDetalleClose = function() {
		$('#modal-detalle').modal('hide');
	}

	$scope.detalle = function() {
		$location.path("/mi-negocio-detalle");
	}

	$scope.salesHistoryReport = function() {
		$location.path("/mi-negocio-detalle-history");
	}

	$scope.salesReporteTA = function() {
		$location.path("/mi-negocio-repTA");
        navigator.vibrate(50);
	}

	$scope.salesReporteBE = function() {
		$location.path("/mi-negocio-repBE");
        navigator.vibrate(50);
	}

	$scope.cargarDatePicker = function() {
		$('#fecha3').datepicker({
			format: "dd/mm/yyyy",
	    	language: "es"
		});
		$('#fecha4').datepicker({
			format: "dd/mm/yyyy",
	    	language: "es"
		});
	}
});
