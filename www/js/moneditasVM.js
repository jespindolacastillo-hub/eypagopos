var moneditas=[];
var preguntas=[];
var sliders=[];
var displayHour;
var pagosMoneditas;


function actualizarImagenesMoneditas(inicioMoneditas = null) {
	console.log("actualizarImagenesMoneditas!");
	if(inicioMoneditas == null)
	{
		mostrarMoneditas = true;
	}
	else
	{
		var fechaHoy=new Date();
		var fechaInicioMoneditas=new Date(inicioMoneditas+" 00:00:00 GMT-0600 (CST)");
		if(fechaHoy >= fechaInicioMoneditas){
			mostrarMoneditas = true;
		}
		else
		{
			mostrarMoneditas = false;
		}
	}

	if(mostrarMoneditas)
	{
		var refMoneCoins = firebase.database().ref("Tiendas/" + idTienda + "/changeCoin/pago");
		refMoneCoins.once("value",function(snapshot){
			if (snapshot.exists()) {
				var jsonChangeCoin = localStorage.getItem('changeCoinOFF');
				var data =  JSON.parse(jsonChangeCoin);

				pagosMoneditas=snapshot.val();
				console.log("pagos",pagosMoneditas);
				console.log("datos moneditas",data);
				documento=data;//JSON.parse(data);

				displayHour = documento.displayHour;

				existeRegistroMoneditasHoy(pagosMoneditas);

				//LIMPIAR REGISTROS REPETIDOS
				limpiarRegistrosMoneditasRepetidos(pagosMoneditas);

				existenPagosPendientes(pagosMoneditas,0);
			}
		});
	}
}

function limpiarRegistrosMoneditasRepetidos(pagos){
	console.log("limpiarRegistrosMoneditasRepetidos",pagos);
	var fechas=[];
	var keys = Object.keys(pagos);
	if(keys.length>0){
		for(var i=keys.length-1;i>=0;i--){
			var pago=pagos[keys[i]];
			if(fechas.indexOf(pago.fechaRegistro)==-1){
				fechas.push(pago.fechaRegistro);
			}else{
				firebase.database().ref("Tiendas/" + idTienda + "/changeCoin/pago/"+keys[i]).remove();
				delete pagos[keys[i]];
			}
		}
	}
}


function existeRegistroMoneditasHoy(pagos){
	console.log("existeRegistroMoneditasHoy!");
	var hoy=new Date();
	var m = hoy.getMonth();
	m++;
	m = m < 10 ? "0" + m : m;
	var d = hoy.getDate() < 10 ? "0" + hoy.getDate() : hoy.getDate();
	var dateString = hoy.getFullYear() + "-" + m + "-" + d;

	var nuevoPago={
		fechaRegistro:dateString,
		monto:"0"
	};

	if(typeof pagos=="undefined"||pagos==null){
		//GENERAR REGISTRO
		var newKey = firebase.database().ref("Tiendas/"+idTienda+"/changeCoin").child('pago').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/changeCoin/pago/"+newKey).set(nuevoPago);
		return;
	}
	var keys = Object.keys(pagos);
	if(keys.length>0){
		var resultado=false;

		//VALIDAR REGISTRO
		for(var i=0;i<keys.length;i++){
			var pago=pagos[keys[i]];

			if(pago.fechaRegistro==dateString){
				resultado=true;
			}
		}

		//GENERAR REGISTRO
		if(!resultado){
			var newKey = firebase.database().ref("Tiendas/"+idTienda+"/changeCoin").child('pago').push().key;
			firebase.database().ref("Tiendas/"+idTienda+"/changeCoin/pago/"+newKey).set(nuevoPago);
		}
	}
}

//TODO ACTUALIZAR
function existenPagosPendientes(pagos,index){
	console.log("existenPagosPendientes!",pagos);

	if(typeof pagos=="undefined"||pagos==null){
		return;
	}

	var keys = Object.
	keys(pagos);
	if(keys.length>index){
		var hoy=new Date();
		var fPago=pagos[keys[index]].fechaPago;

		//SI EXISTE MOSTRAR

		var fechaRegistro=new Date(pagos[keys[index]].fechaRegistro+" "+displayHour+":00:00 GMT-0600 (CST)");
			console.log("fpago ",fPago);

		dbSql.makeInDB("select * from tb_monedas_vm where timestamp = "+pagos[keys[index]].fechaRegistro,
		[],
		function(data1,results)
		{
			console.log("fRegistro",fechaRegistro);
			console.log("pagos en BD",results.rows);
			if((typeof fPago=="undefined"||fPago==null) && results.rows.length == 0 ){

				if(hoy>fechaRegistro){
					console.log("cumple!");
					procesoMoneditas = true;
					/*
					var monthNames = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
					var dayNames = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
					var dateString = dayNames[fechaRegistro.getUTCDay()] + " " + fechaRegistro.getUTCDate() + " de " + monthNames[fechaRegistro.getUTCMonth()] + " del " + fechaRegistro.getUTCFullYear();
					*/

					var m = fechaRegistro.getMonth();
					m++;
					m = m < 10 ? "0" + m : m;
					var d = fechaRegistro.getDate() < 10 ? "0" + fechaRegistro.getDate() : fechaRegistro.getDate();
					var dateString; //= fechaRegistro.getFullYear() + "-" + m + "-" + d;

					if (connection()) {
							dateString = fechaRegistro.getFullYear() + "-" + m + "-" + d;
					}else{
						dateString = getPartialTimeStamp();
					}

					$(".tituloModalMoneditas").data("fecha", dateString);
					$(".tituloModalMoneditas").data("idFb", keys[index]);
					$(".tituloModalMoneditas").html("");
					$(".tituloModalMoneditas").append("Aportaci&oacute;n d&iacute;a: " + dateString);
					getIngresosMoneditas(dateString);
					getClientesMoneditas(dateString);
					getTicketsMoneditas(dateString);
					$("#modalMoneditas").modal("show");

					return;
				}


			}
			else
			{
				console.log("entra recursivo",index);
				existenPagosPendientes(pagos,index+1);
			}
		});
	}
}

function htmlMoneditas() {
	console.log("htmlMoneditas");
	htmlSeleccionMoneditas();
	htmlSlidersMoneditas();
	htmlCuestionarioMoneditas();
}

function htmlCuestionarioMoneditas() {
	console.log("htmlCuestionarioMoneditas!");
	var htmlCuestionario = "";
	for (var i = 0; i < preguntas.length; i++) {
		htmlCuestionario += "<div style='margin:5px;'>";
		htmlCuestionario += "<input type='radio' class='preguntaMoneditas' id='preguntaMoneditas" + i + "' name='preguntasMoneditas' value='" + i + "' /><label class='preguntaMoneditas' for='preguntaMoneditas" + i + "'> &nbsp; " + decode_utf8(encode_utf8(preguntas[i])) + "</label>";
		if (i == preguntas.length - 1) {
			htmlCuestionario += " &nbsp; ¿Por qu&eacute;? <input type='text' class='form-control' name='otroPreguntasMoneditas' />";
		}
		htmlCuestionario += "</div>";
	}
	htmlCuestionario += "<div style='text-align:right;'><button onClick='cuestionarioMoneditas()'>Enviar</button></div>";
	$("#cuestionarioMoneditas").empty();
	$("#cuestionarioMoneditas").append(htmlCuestionario);
}

function htmlSlidersMoneditas() {
	console.log("htmlSlidersMoneditas!");
	var htmlSliders = "<div id='carousel-moneditas' class='carousel slide' data-ride='carousel'><div class='carousel-inner' role='listbox'>";
	for (var i = 0; i < sliders.length; i++) {
		if (i == 0) {
			htmlSliders += '<div class="item active">';
		} else {
			htmlSliders += '<div class="item">';
		}
		htmlSliders += "<img src='" + sliders[i] + "' />";
		htmlSliders += "</div>";
	}
	htmlSliders += '</div></div>';
	$("#sliderMoneditas").empty();
	$("#sliderMoneditas").append(htmlSliders);
	$('#carousel-moneditas').carousel();
}

function htmlSeleccionMoneditas() {
	console.log("htmlSeleccionMoneditas!");
	ordenarMoneditas();
	var htmlSeleccion = "";
	var width = (100 / moneditas.length) - 1;
	for (var i = 0; i < moneditas.length; i++) {
		console.log("i",i);
		htmlSeleccion += "<div style='width:" + width + "%;float:left;'><img src='" + moneditas[i].imagen + "' class='img-responsive center-block  monedita_img' onClick='seleccionMoneditas(" + moneditas[i].valor + ")'/></div>";
		console.log(htmlSeleccion);
	}
	htmlSeleccion += "<div style='clear:both'></div>";
	$("#seleccionMoneditas").empty();
	$("#seleccionMoneditas").append(htmlSeleccion);
}

function ordenarMoneditas() {
	console.log("ordenarMoneditas!");
	for (var i = 0; i < moneditas.length - 1; i++) {
		for (var j = i + 1; j < moneditas.length; j++) {
			if (moneditas[i].valor < moneditas[j].valor) {
				var aux = moneditas[i];
				moneditas[i] = moneditas[j];
				moneditas[j] = aux;
			}
		}
	}
}

function guardarImagenDocumentoMoneditas(rsc) {
	if(rsc)
	{
		console.log("guardarImagenDocumentoMoneditas!",rsc);
		var onError = function() {
			DocumentosCouch.downloadImage(rsc.path);
		};
		var onSuccess = function(fileEntry) {

			if(typeof rsc.value=="undefined"||rsc.value==null){
				rsc.value=0;
			}

			//TODO
			console.log("!value",rsc.value);
			console.log("!valor",parseInt(rsc.value));

			var monedita = {
				imagen : fileEntry.toURL(),
				valor : parseInt(rsc.value)
			};
			moneditas.push(monedita);
			htmlMoneditas();
		};
		window.resolveLocalFileSystemURL(cordova.file.dataDirectory + rsc.path, onSuccess, onError);
	}
};

function guardarImagenSlidersMoneditas(rsc) {
	if(rsc)
	{
		console.log("guardarImagenSlidersMoneditas!");
		var onError = function() {
			DocumentosCouch.downloadImage(rsc.path);
		};
		var onSuccess = function(fileEntry) {
			sliders.push(fileEntry.toURL());
			htmlMoneditas();
		};
		window.resolveLocalFileSystemURL(cordova.file.dataDirectory + rsc.path, onSuccess, onError);
	}
}

function seleccionMoneditas(cantidad) {
	console.log("seleccionMoneditas!",cantidad);

	if (cantidad == 0 || isNaN(cantidad) ) {
		$("#modalMoneditasCuestionario").modal("show");
	} else if (cantidad == 1 || cantidad == 101) {
		$("#otraCantidadInputMoneditas").show();
	} else {
		getConfirmation(cantidad);
	}
}

function otraCantidadMoneditas() {
	console.log("otraCantidadMoneditas!");
	var cantidad = $("input[name='otraCantidadInputMoneditas']").val();
	var cantidadConfirmada = $("input[name='confirm_otraCantidadInputMoneditas']").val();
	if(cantidad != cantidadConfirmada){
		alert("Las cantidades no coinciden");
		return;
	}
	else if (cantidad == null || cantidad.length == 0 || /^\s*$/.test(cantidad)) {
		alert("Escriba una cantidad");
		return;
	} else if (cantidad < 0) {
		alert("La cantidad no debe ser negativa");
		return;
	} else if (cantidad > 999) {
		alert("La cantidad no debe ser mayor a 999");
		return;
	}else if (cantidad == 0) {
		$("#modalMoneditasCuestionario").modal("show");
		return;
	} else {
		getConfirmation(cantidad);
	}
}

function getConfirmation(cantidad){
	console.log("getConfirmation!");
   var retVal = confirm("¿Desea donar la cantidad de $" + cantidad + "?");
   if( retVal == true ){
       pagarMoneditas(cantidad);
       return true;
   }
   else{
		//usuario canceló  la confirmación
        return false;
   }
}

function pagarMoneditas(cantidad,motivo) {

	$("#modalMoneditas").hide();
	$('#modalLoading').modal('show');
	if (!connection()) {
		var fecha	=	$(".tituloModalMoneditas").data("fecha");
		var idFb	=	$(".tituloModalMoneditas").data("idFb");
		console.log("fechasss",fecha);
			dbSql.makeInDB("insert into  tb_monedas_vm  (enviado,monto,timestamp,idFb) values (0,"+cantidad+",'"+fecha+"','"+idFb+"')",
		    [],
		    function(data1,results)
		    {
						console.log(results.rows)
						$("#modalMoneditas").hide()
		     });
	}else{
			console.log("pagarMoneditas!");
			console.log("!respuesta",motivo);
			var fecha=$(".tituloModalMoneditas").data("fecha");
			var idFb=$(".tituloModalMoneditas").data("idFb");
			var cobros = [{
				fecha:$(".tituloModalMoneditas").data("fecha"),
				monto:cantidad
			}];

			console.log(cobros,motivo);
			var cont = {
				Transaccion : {
					InfoTransaccion : {
						name : "",
						type : "RUA",
						idTipoPago : "5",
						idTransSwitch : generateIdTransaction(infoService.idUsuarioOrigen)
					},
					versionComisiones : versionComisiones+"",
					idUsuarioOrigen : idTienda,
					aliasUsuarioOrigen : device.model,
					//operacionLimiteDiario:"",
					PagoRUAList : {
						pagoRUA : cobros
					}
				}
			};

			var functionError = function(e) {
				console.log("Error servicioMoneditas", e);
				dbSql.makeInDB("insert into  tb_monedas_vm  (enviado,monto,timestamp,idFb) values (0,"+cantidad+",'"+fecha+"','"+idFb+"')",
				[],
				function(data1,results)
				{
					console.log(results.rows)
					$("#modalMoneditas").hide()
				});
			};
			var functionParam = function(param) {
				var functionCont = function(cont) {
					var request = {
						request : {
							param : param,
							cont : cont,
							"@xmlns" : "http://xml.netbeans.org/schema/genericEntranceSchema"
						}
					};
					console.log("JSON.stringify(request)", JSON.stringify(request));
					$.ajax({
						url : urlGenericEntrance,
						data : "request="+JSON.stringify(request),
						type : "POST",
						method: "POST",
						// contentType : "application/json",
						// headers : {
						// 	Accept : "application/json"
						// },
						crossDomain : true,
						error: function(){
							dbSql.makeInDB("insert into  tb_monedas_vm  (enviado,monto,timestamp,idFb) values (0,"+cantidad+",'"+fecha+"','"+idFb+"')",
							[],
							function(data1,results)
							{
								console.log("error timeout");
								$("#modalMoneditas").hide()
							});
						},
						timeout: 20000,

					}).done(function(dataXML) {
						//console.log("urlGenericEntrance",dataStr);

						//var dataJSON=JSON.parse(dataStr);
						var x2js = new X2JS();
						var dataJSON = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(dataXML)).response);
						var msg = dataJSON.response.msg;
						if (dataJSON.response.error) {
							console.log("servicioMoneditas ERROR", msg);
							dbSql.makeInDB("insert into  tb_monedas_vm  (enviado,monto,timestamp,idFb) values (0,"+cantidad+",'"+fecha+"','"+idFb+"')",
							[],
							function(data1,results)
							{
								console.log(results.rows)
								$("#modalMoneditas").hide()
							});
						} else {
							var fDesencriptar = function(msgStr) {
								console.log("servicioMoneditas MSG",msgStr);
								msg=JSON.parse(msgStr);
								//for (var i = 0; i < msg.PagoRUAList.pagoRUA.length; i++) {
									/*if (msg.PagoRUAList.pagoRUA[i].cobrado) {
										var updateValue = {
											enviado : 1
										};
										var arrayCondition = "timestamp = ?";
										var arrayDataCondition = [msg.PagoRUAList.pagoRUA[i].fecha];
										dbSql.updateRows("tb_monedas_vm", updateValue, arrayCondition, arrayDataCondition, null);
									}*/
								guardarPagoMoneditasFirebase(cantidad,motivo,fecha);
 								$("#modalMoneditasCuestionario").modal("hide");
								//}
							};
							desencriptarThread(msg, fDesencriptar, functionError,null,null,infoService.key);
						}
					});
				};
				encriptarThread(JSON.stringify(cont), functionCont, functionError, null, null, infoService.key);
			};
			getNewParamServiceThread(functionError, functionParam, keytransactionMovile);
	}
	$('#modalLoading').modal('hide');
}

function guardarPagoMoneditasFirebase(cantidad,motivo,fecha){
	console.log("guardarPagoMoneditasFirebase!");
	console.log("!cantidad",cantidad);
	console.log("!motivo",motivo);
	console.log("!fecha",fecha);

	if(typeof motivo=="undefined"||motivo==null){
		motivo="false";
	}
	else{
		cantidad = "0.0";
	}

	console.log("cantidad",cantidad);
	console.log("motivo",motivo);
	console.log("fecha",fecha);

	var pagos=pagosMoneditas;

	var keys = Object.keys(pagos);
	if(keys.length>0){
		var dt=new Date();
		var m = dt.getMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dt.getDate() < 10 ? "0" + dt.getDate() : dt.getDate();
		var dateString = dt.getFullYear() + "-" + m + "-" + d+" "+dt.getHours()+":"+dt.getMinutes()+":"+dt.getSeconds();

		for(var i=0;i<keys.length;i++){
			console.log("!"+pagos[keys[i]].fechaRegistro,fecha);

			if(pagos[keys[i]].fechaRegistro==fecha){
				pagos[keys[i]].enviado="1";
				pagos[keys[i]].fechaPago=dateString;
				pagos[keys[i]].monto=cantidad+"";
				pagos[keys[i]].motivo=motivo;

				console.log("hacer pago");
				firebase.database().ref("Tiendas/"+idTienda+"/changeCoin/pago/"+keys[i]).set(pagos[keys[i]]);
				$("#modalMoneditas").modal("hide");
				actualizarImagenesMoneditas();//
				return;
			}
		}
	}
}

function cuestionarioMoneditas() {
	console.log("cuestionarioMoneditas!");

	var indicePregunta = $("input[name='preguntasMoneditas']:checked").val();
	var pregunta = "";
	if ( typeof indicePregunta == "undefined" || indicePregunta == null) {
		alert("Seleccione una de las opciones");
		return;
	} else if (indicePregunta == preguntas.length - 1) {
		pregunta = $("input[name='otroPreguntasMoneditas']").val();
		pregunta = pregunta.trim();
		if (pregunta == "" || pregunta == " ") {
			alert("Escriba el motivo");
			return;
		}
	} else {
		pregunta = preguntas[indicePregunta];
	}

 	//nuevoRegistroMoneditas();
	console.log("!respuesta",pregunta);
	pagarMoneditas(0,pregunta);



	$("#modalMoneditasCuestionario").modal("hide");
}



function programarMoneditas() {
	var now = new Date();
	var millisTill10 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), displayHour, 0, 0, 0) - now;
	if (millisTill10 < 0) {
		millisTill10 = 0;
	}
	setTimeout(actualizarImagenesMoneditas, millisTill10);
}

function getIngresosMoneditas(fecha) {
	console.log("getIngresosMoneditas fecha:"+fecha);
	var arrayFecha = fecha.split("-");
	var mes = arrayFecha[1];
	console.log("getIngresosMoneditas mes:"+mes);
	// var query = "SELECT SUM(total) AS resultado FROM ticket WHERE DATE(date)=DATE()";
	var query = "SELECT SUM(total) AS resultado FROM tb_salidas_ventas_vm WHERE strftime('%m',fecha) = '"+mes+"'";
	dbSql.makeInDB(query, [], function(tx, rs) {
		var resultado = rs.rows[0].resultado;
		resultado = Math.round(resultado * 100) / 100;
		$("#ingresosMoneditas").empty();
		$("#ingresosMoneditas").append("$" + resultado);
	}, null);
}

function getClientesMoneditas(fecha) {
	console.log("getClientesMoneditas!");

	// var query = "SELECT COUNT(*) AS resultado FROM ticket WHERE DATE(date)=DATE()";
	var query = "SELECT COUNT(*) AS resultado FROM tb_clientes";
	dbSql.makeInDB(query, [], function(tx, rs) {
		var resultado = rs.rows[0].resultado;
		$("#clientesMoneditas").empty();
		$("#clientesMoneditas").append(resultado);
	}, null);
}

function getTicketsMoneditas(fecha) {
	var arrayFecha = fecha.split("-");
	var mes = arrayFecha[1];
	console.log("getTicketsMoneditas mes:"+mes);
	// var query = "SELECT SUM(total)/COUNT(*) AS resultado FROM ticket WHERE DATE(date)=DATE()";
	var query = "SELECT COUNT(*) AS resultado FROM tb_salidas_ventas_vm WHERE strftime('%m',fecha) = '"+mes+"'";
	dbSql.makeInDB(query, [], function(tx, rs) {
		var resultado = rs.rows[0].resultado;
		resultado = Math.round(resultado * 100) / 100;
		$("#ticketsMoneditas").empty();
		$("#ticketsMoneditas").append(resultado);
	}, null);
}

function getServiciosMoneditas() {
	console.log("getServiciosMoneditas!");

}

 function connection(){

				 // var networkState = navigator.connection.type;
				 // return networkState;
				 var networkState = navigator.connection.type;
		 var states = {};
		 states[Connection.UNKNOWN]  = 'Unknown connection';
		 states[Connection.ETHERNET] = 'Ethernet connection';
		 states[Connection.WIFI]     = 'WiFi connection';
		 states[Connection.CELL_2G]  = 'Cell 2G connection';
		 states[Connection.CELL_3G]  = 'Cell 3G connection';
		 states[Connection.CELL_4G]  = 'Cell 4G connection';
		 states[Connection.CELL]     = 'Cell generic connection';
		 states[Connection.NONE]     = 'No network connection';

		 if(states[networkState] == 'No network connection'){
			 return false;
		 }else{
			 return true;
		 }
 }

  function pagarMoneditasOffline(cantidad, fechaPago){


		var fecha=fechaPago;
		var cobros = [{
			fecha:fechaPago,
			monto:cantidad
		}];

		var cont = {
			Transaccion : {
				InfoTransaccion : {
					name : "",
					type : "RUA",
					idTipoPago : "5",
					idTransSwitch : generateIdTransaction(infoService.idUsuarioOrigen)
				},
				versionComisiones : versionComisiones+"",
				idUsuarioOrigen : idTienda,
				aliasUsuarioOrigen : device.model,
				//operacionLimiteDiario:"",
				PagoRUAList : {
					pagoRUA : cobros
				}
			}
		};

		var functionError = function(e) {
			console.log("Error servicioMoneditas", e);
		};
		var functionParam = function(param) {
			var functionCont = function(cont) {
				var request = {
					request : {
						param : param,
						cont : cont,
						"@xmlns" : "http://xml.netbeans.org/schema/genericEntranceSchema"
					}
				};
				console.log("JSON.stringify(request)", JSON.stringify(request));
				$.ajax({
					url : urlGenericEntrance,
					data : "request="+JSON.stringify(request),
					type : "POST",
					method: "POST",
					// contentType : "application/json",
					// headers : {
					// 	Accept : "application/json"
					// },
					crossDomain : true,
					error: function(){
					console.log("error timeout");
				},
					timeout: 60000,

				}).done(function(dataXML) {
					//console.log("urlGenericEntrance",dataStr);

					//var dataJSON=JSON.parse(dataStr);
					var x2js = new X2JS();
					var dataJSON = JSON.parse(x2js.xml_str2json(new XMLSerializer().serializeToString(dataXML)).response);
					var msg = dataJSON.response.msg;
					if (dataJSON.response.error) {
						console.log("servicioMoneditas ERROR", msg);
					} else {
						var fDesencriptar = function(msgStr) {
							console.log("servicioMoneditas MSG",msgStr);
							msg=JSON.parse(msgStr);
							//for (var i = 0; i < msg.PagoRUAList.pagoRUA.length; i++) {
								/*if (msg.PagoRUAList.pagoRUA[i].cobrado) {
									var updateValue = {
										enviado : 1
									};
									var arrayCondition = "timestamp = ?";
									var arrayDataCondition = [msg.PagoRUAList.pagoRUA[i].fecha];
									dbSql.updateRows("tb_monedas_vm", updateValue, arrayCondition, arrayDataCondition, null);
								}*/
							guardarPagoMoneditasFirebase(cantidad,motivo,fecha);
 							//}
						};
						desencriptarThread(msg, fDesencriptar, functionError,null,null,infoService.key);
					}
				});
			};
			encriptarThread(JSON.stringify(cont), functionCont, functionError, null, null, infoService.key);
		};
		getNewParamServiceThread(functionError, functionParam, keytransactionMovile);

	}



function getTimeStamp(){

	now = new Date();
 year = "" + now.getFullYear();
 month = "" + (now.getMonth() + 1); if (month.length == 1) { month = "0" + month; }
 day = "" + now.getDate(); if (day.length == 1) { day = "0" + day; }
 hour = "" + now.getHours(); if (hour.length == 1) { hour = "0" + hour; }
 minute = "" + now.getMinutes(); if (minute.length == 1) { minute = "0" + minute; }
 second = "" + now.getSeconds(); if (second.length == 1) { second = "0" + second; }
 return year + "-" + month + "-" + day + " " + hour + ":" + minute + ":" + second;
}

function getPartialTimeStamp(){
   now = new Date();
  year = "" + now.getFullYear();
  month = "" + (now.getMonth() + 1); if (month.length == 1) { month = "0" + month; }
  day = "" + now.getDate(); if (day.length == 1) { day = "0" + day; }

  return year + "-" + month + "-" + day

}


function encode_utf8(s) {
  return unescape(encodeURIComponent(s));
}

function decode_utf8(s) {
  return decodeURIComponent(escape(s));
}
