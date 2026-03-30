app.controller('negocioController', function($scope, $location, $rootScope){
$rootScope.backHeader=function(){
		window.location = "#mi-negocio-mosaico";
	}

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

	////
	//Cargar Graficas
	////
	$scope.configGraficas={ingresos:{},clientes:{},ticketPromedio:{}};
	$scope.infoMiNegocio=function(fecha){
		$("p.fecha").css("text-decoration","none");
		$("span."+fecha+" p.fecha").css("text-decoration","underline");
		//Consultas de puntos a graficar
		var queries={
			hoy:{
				ingresos:"SELECT SUM(total) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE() GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE() GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, STRFTIME('%H',fecha) AS x FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE() GROUP BY x",
			},
			semana:{
				ingresos:"SELECT SUM(total) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-7 days') GROUP BY x",
			},
			mes:{
				ingresos:"SELECT SUM(total) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, DATE(fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-30 days') GROUP BY x",
			},
			anio:{
				ingresos:"SELECT SUM(total) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
				clientes:"SELECT COUNT(*) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS y, STRFTIME('%m',fecha) AS x FROM tb_salidas_ventas_vm WHERE fecha>=DATE('now','-365 days') GROUP BY x",
			}
		};
		$.each(queries[fecha],function(key,value){
			dbSql.makeInDB(
				value,
				[],
				function(tx, rs) {
					var puntos=[];
					for (var i = 0; i < rs.rows.length; i++) {
						puntos.push(rs.rows.item(i));
					}
					$scope.graficarMiNegocio(fecha,key,puntos);
		        },
		        function(tx, err) {
					console.log("error interno ",err);
					alert("Error interno select: "+err);
				}
			);
		});
	};

	$scope.graficarMiNegocio=function(fecha,clase,puntos){
		//Consultas de punto de comparacion
		var queries={
			hoy:{
				ingresos:"SELECT SUM(total) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE('now','-1 days') GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE('now','-1 days') GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, DATE(fecha) AS fecha FROM tb_salidas_ventas_vm WHERE DATE(fecha)=DATE('now','-1 days') GROUP BY fecha"
			},
			semana:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-7 days') AND fecha>=DATE('now','-14 days')"
			},
			mes:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-30 days') AND fecha>=DATE('now','-60 days')"
			},
			anio:{
				ingresos:"SELECT SUM(total) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')",
				clientes:"SELECT COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior FROM tb_salidas_ventas_vm WHERE fecha<DATE('now','-365 days') AND fecha>=DATE('now','-730 days')"
			}
			/*semana:{
				ingresos:"SELECT SUM(total) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, STRFTIME('%W',date) AS fecha FROM ticket WHERE STRFTIME('%W',date)+0=STRFTIME('%W')-1 GROUP BY fecha"
			},
			mes:{
				ingresos:"SELECT SUM(total) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha",
				clientes:"SELECT COUNT(*) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha",
				ticketPromedio:"SELECT SUM(total)/COUNT(*) AS anterior, STRFTIME('%m',date) AS fecha FROM ticket WHERE STRFTIME('%m',date)+0=STRFTIME('%m')-1 GROUP BY fecha"
			}*/
		};
		var meses3letras=[
			"Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"
		];
		var total=0;
		var labels=[];
		var data=[];
		console.log("graficarMiNegocio",puntos);

		if(puntos.length>0){
			$("#grafica-"+clase).show();
			$("#vacio-"+clase).hide();
		}else{
			$("#grafica-"+clase).hide();
			$("#vacio-"+clase).show();
		}

		if(puntos.length==1){
			labels.push("");
			data.push(null);
		}
		$.each(puntos,function(index,value){

			total+=this.y;
			if(fecha=="anio"){
				labels.push(meses3letras[parseInt(this.x)-1]);
			}else if(fecha=="mes"||fecha=="semana"){
				var aux=this.x.split("-");
				console.log("clase",clase);
				console.log("label",aux[2]+" "+meses3letras[aux[1]-1]);
				labels.push(aux[2]+" "+meses3letras[aux[1]-1]);
			}else{
				labels.push(parseInt(this.x));
			}
			data.push(this.y);

			if(index<puntos.length-1){
				if(fecha=="anio"||fecha=="hoy"){
					var aux=parseInt(this.x);


					while(aux+1!=puntos[index+1].x){
						data.push(0);
						if(fecha=="anio"){
							labels.push(meses3letras[parseInt(aux+1)-1]);
						}else{
							labels.push(parseInt(aux+1));
						}
						aux++;
					}
				}else{
					var dateAux=new Date(this.x);
					dateAux.setDate(dateAux.getDate() + 1);

					var dateNext=new Date(puntos[index+1].x);
					var dNext=dateNext.getUTCDate();
					var mNext=dateNext.getUTCMonth();


					while(!(dateAux.getUTCDate()==dNext&&dateAux.getUTCMonth()==mNext)){
						data.push(0);
						labels.push(dateAux.getUTCDate()+" "+meses3letras[dateAux.getUTCMonth()]);
						dateAux.setDate(dateAux.getDate() + 1);
					}
				}
			}



			console.log("labels",labels);
		});
		if(puntos.length==1){
			labels.push("");
			data.push(null);
		}
		total=Math.round(total*100)/100;
		$("#monto-"+clase).html(total);
		$("#porcen-"+clase).empty();
		$scope.configGraficas[clase].data.labels=labels;
		$scope.configGraficas[clase].data.datasets[0].data=data;
		console.log("$scope.configGraficas[clase]",$scope.configGraficas[clase]);
		window[clase].update();
		dbSql.makeInDB(
			queries[fecha][clase],
			[],
			function(tx, rs) {
				var punto=null;
				for (var i = 0; i < rs.rows.length; i++) {
					punto=rs.rows.item(i);
				}
				var porcentaje;
				console.log("punto");
				console.log(punto);
				if(punto!=null){
					//TODO imagen positivo negativo
					console.log("punto.anterior");
					console.log(punto.anterior);
					porcentaje=Math.round(((total*100/punto.anterior)-100)*100)/100;
					console.log("porcentaje");
					console.log(porcentaje);
					if(porcentaje<0){
						porcentaje*=-1;
						$("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/bajar.svg");
					}else{
						$("#imagen-"+clase).prop("src","img/"+$rootScope.proyect+"/ta/subir.svg");
					}
					if(punto.anterior==null||punto.anterior==0){
						console.log("punto.anterior null");
						$("#porcen-"+clase).html("");
					}else{
						console.log("punto.anterior no null");
						$("#porcen-"+clase).html(porcentaje+"%");
					}
				}
	        },
	        function(tx, err) {
				console.log("error interno ",err);

				alert("Error interno select: "+JSON.stringify(err));
			}
		);
	};
	////////////////////////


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