
app.controller('depositController', function($scope, $location, $rootScope){

	if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
		var desactivaBtnBanorte =  document.getElementById('refBanorte');
		if(desactivaBtnBanorte)
 			desactivaBtnBanorte.style.display = 'block';
	}else{
		var desactivaBtnBanorte =  document.getElementById('refBanorte');
		if(desactivaBtnBanorte)
			desactivaBtnBanorte.style.display = 'none';
	}


window.shouldRotateToOrientation = function(degrees) {
	return true;
};

$rootScope.direccion = $location.path();

//tab menu BE
$('#myTab a').click(function (e) {
 	e.preventDefault()
	$(this).tab('show')
})

// accordion banacomer banorte paynet
$('#refBanorte').click(function(){
	var objRefeferencia = {};
	objRefeferencia.numRef = infoService.idTienda//infoService.idUsuarioOrigen;
	PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Banorte",objRefeferencia]);


});

$("#imprimirPaynet").click(function(){
	var objRefeferencia = {};
	objRefeferencia.numPay = $("htmldiv div:last-child").html();//infoService.idUsuarioOrigen;
	console.log("numpay",objRefeferencia);
	//PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Paynet",objRefeferencia]);

});

function impPay(){
	var objRefeferencia = {};
	objRefeferencia.numPay = $("htmldiv div:last-child").html();//infoService.idTienda//infoService.idUsuarioOrigen;
	console.log("numpay",objRefeferencia);

//	PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},['Paynet',objRefeferencia]);
}

function impBancomer(){
	var objRefeferencia = {};
	objRefeferencia.numPay = $("htmldiv div:last-child").html();//infoService.idTienda//infoService.idUsuarioOrigen;
	console.log("numpay",objRefeferencia);

//	PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},['Paynet',objRefeferencia]);
}


$scope.model_Bank={};
$scope.bank = [];
$scope.sheetbank = [];  //el numero de cuenta del usurio
$scope.sheetbankAll = [];
$scope.modePayment=[{idMode:1,nombreMode:"Transfencia electrónica"},{idMode:2,nombreMode:"Depósito bancario (Efectivo)"}];
$scope.storeNumber="";
$scope.customerNumber = "";
$scope.statutbank="";
$scope.isCollapsed = false;
$scope.referencia={};

$scope.Getid_tienda=function(){
	return (idTienda);
}

$scope.Save_elementBank=function(){
if(dbSql != null){


		    $scope.sheetbank=[];
			// $scope.modePayment=[];

			var arrayColumns=["*"];
			var condition="";
			var arrayData = [];

			var functionSuccess= function(tx, rs) {

	            for (var i = 0; i < rs.rows.length; i++) {
				    //$scope.sheetbank.push(rs.rows.item(i));
					$scope.sheetbankAll.push(rs.rows.item(i));
					// $scope.modePayment.push(rs.rows.item(i));

	            }
    			if (!$scope.$$phase) $scope.$apply();


    	 console.log("rs",rs);

 // $scope.$apply();
	        };

			dbSql.selectRows("tb_catalogo_cuentas_vm", arrayColumns, condition, arrayData, functionSuccess);

		}
}

$scope.SaveBank=function(){

		if(dbSql != null){
			$scope.bank=[];
			var arrayColumns=["*"];
			var condition="";
			var arrayData = [];

			var functionSuccess= function(tx, rs) {

	            for (var i = 0; i < rs.rows.length; i++) {
					$scope.bank.push(rs.rows.item(i));
	            }
    			if (!$scope.$$phase) $scope.$apply();


    	// console.log(rs);

 // $scope.$apply();
	        };

			dbSql.selectRows("tb_bancos_vm", arrayColumns, condition, arrayData, functionSuccess);

		}
	}




$scope.SaveBank();
$scope.Save_elementBank();


$scope.reset = function() {
	 $scope.model_Bank  = {};

	$scope.$apply();
};




$scope.validateMonto = function(){
	if($rootScope.numberValidate($("#monto_referencia_deposito").val(),true,false)){
		$scope.messageShow("<strong>¡Ups! </strong><br/>Monto invalido",'2000');
		setTimeout(function(){
				$scope.model_Bank.Monto="";
				$("#monto_referencia_deposito").val("");
				if (!$scope.$$phase) $scope.$apply();
    },1000);
	}
}



//consumir el servicio
$scope.Save_deposito=function(){


$("#btn_report").addClass("hide");
$("#loadingReport").removeClass("hide");

console.log("$scope.model_Bank",$scope.model_Bank)
    if($scope.Validation_deposite()){



  var failFunction = function(msg){
	if(msg)
		$scope.messageShow(msg);

		$("#btn_report").removeClass("hide");
		$("#loadingReport").addClass("hide");
	};


       if(infoService.error){
		  failFunction(infoService.descripcionError);
	}

	   else{
      var fechaDeposito = $scope.model_Bank.fecha.split('/');
	   	var date = new Date(fechaDeposito[1] + '/' + fechaDeposito[0] + '/' + fechaDeposito[2]);
	   	var cont = {
					"folio": $scope.model_Bank.Folio, //folio bancario
					"cuenta" : $scope.model_Bank.sheetbank, //id de cuenta deposito
					"monto": $scope.model_Bank.Monto,
					"fecha": date.getFullYear()+"-"+twoDigitNumber(date.getMonth()+1)+"-"+twoDigitNumber(date.getDate()),//String($scope.model_Bank.fecha+"_").substring(0, 10),
					"hora": $scope.model_Bank.hora+":"+$scope.model_Bank.minutos+":"+"00",
					"sucursal":$scope.model_Bank.Descripcion
					};

		var  Transaction= {

			"userMovil" : parseInt(infoService.idTienda),
	 		"idDisp" :infoService.macAddress,
	 		"idUsuarioOrigen" :parseInt(infoService.idUsuarioOrigen),
	 		"cont": JSON.stringify(cont),
	 		"type": "RBE",
		 	"cifrado": true,
		 	"idApp":idAppMovil


		};
		console.log("Transaction",Transaction);

          var fSuccess=function(TransactionEncripter)
          {


						var requestBE = {"request":
												{
												 "transaccion" : TransactionEncripter,

											 	 "@xmlns": "http://xml.netbeans.org/schema/entryRecargaBolsaElectronica"
												}
										};
										console.log("requestBE",requestBE);

										var sucesstransactionBE=function(objService)
										{

											console.log("respService",objService);

												if(objService.response.error && objService.response.error != "false"){
													failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
												}else{

													// var fSuccessD=function(respMsgDese)
													// {

													// 	var registroResp =JSON.parse(respMsgDese).response;
													// 	// console.log("registroResp",JSON.stringify(respMsgDese));
													// 	//  var registroResp= JSON.stringify(respXml);
													// 	console.log(registroResp);

													// 	  if(registroResp.error == true){


														 						Plugin_Alert.showAlert("¡Transacción exitosa!","Tu id de depósito : "+objService.response.msg,"true");







																				$("#btn_report").removeClass("hide");
																				$("#loadingReport").addClass("hide");

																				$scope.reset();

													// 	 					}else{

													// 	 						if(registroResp.error == false)
													// 	 						{
													// 	 							alert("Acción no satisfactoria:\n  Recarga tu Bolsa electronica\n "+registroResp.msg+"\n"+


													// 								"Folio ya registado: "+registroResp.msg);



													// 	 						}
													// 	 						$scope.messageShow("No fue aprovado")
													// 	 					}




													// }
													// 	desencriptarThread(objService.response.msg,fSuccessD, failFunction, null, "",keytransaction);


												}//fin fSuccessD

										}//fin sucesstransaRefere...


									servicioGeneralEntryPoint(urlrecargaBolsaElectronica,JSON.stringify(requestBE),sucesstransactionBE,failFunction);



          }

	     encriptarThread(JSON.stringify(Transaction),fSuccess, failFunction, null, "", keytransaction);
		}



   }
   else{
			$("#btn_report").removeClass("hide");
			$("#loadingReport").addClass("hide");
			$scope.messageShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
	    }




}


//consumir el servicio para imprimir referencia bancomer

$scope.reference_deposito=function(imprimir){



  $scope.registroResp ="Espera...";
	// if (!$scope.$$phase) $scope.$apply();
  //fonction error
	var failFunction = function(msg){
		if(msg)
			$scope.messageShow(msg);
	};

	if(infoService.error){
		failFunction(infoService.descripcionError);
	}else{

        var  TransactionReferencia= {
				"userMovil" : infoService.idTienda,
		 		"idDisp" :infoService.macAddress,
		 		"idUsuarioOrigen" :parseInt(infoService.idUsuarioOrigen),
		 		"cont": "",
		 		"type": "RBC",
			 	"cifrado": true
			};


		console.log("TransactionReferencia",TransactionReferencia);


	    //function success del servicio
        var fSuccess=function(TransactionEncripter){

			var requestReferencia = {"request":
										{
									 		"transaccion" : TransactionEncripter,
									 		"@xmlns": "http://xml.netbeans.org/schema/entradaReferenciaBancomerSchema"
										}
									};
			console.log("requestReferencia",requestReferencia);

			var sucesstransactionReferencia=function(respService){
					console.log("respService",respService);

	                var objService = respService;//JSON.parse(x2js.xml_str2json(respService).response);

					if(objService.response.error && objService.response.error != "false"){
							failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
					}
					else{

						var fSuccessD=function(respMsgDese){

							var regiResp = JSON.parse(respMsgDese);
							$scope.registroResp =regiResp.referencia;
							console.log("$scope.registroResp",$scope.registroResp);
							var objRefeferencia = {};
							objRefeferencia.numRef = regiResp.referencia;
							console.log("objeto referencia",objRefeferencia);
							if(imprimir){
								PluginsVM.imprimirReferenciaBanco(function(data){console.log(data)},function(data){console.log(data)},["Bancomer",objRefeferencia]);
								$('#Help_Bancomer').modal('hide');
							}

							if (!$scope.$$phase) $scope.$apply();



						}//fin fSuccessD

						desencriptarThread(objService.response.msg,fSuccessD, failFunction, null, "",keytransaction);

					}//fin else

				}//fin sucesstransaRefere...




				// var testService = '{"response":		{		 "error": false, "idError" : "","msg" : "D7B50EC8BF3B258782AD670AEC23A25E352B084914DA6A1DB9C55AA8CC9BB80CFADC43D27492A35257413ACE2F793FD54E9265BA6B3FA8EB0F2B07C2185D8BFBE313CF784988252FF821AE3ACD8CC5F453B245709FE4361C144172C8F7682E7A"}	}';
				// sucesstransactionReferencia(testService);
				servicioGeneralEntryPoint(urlRferenciaBancomer,JSON.stringify(requestReferencia),sucesstransactionReferencia,failFunction);

			}//fin fSuccess


     	encriptarThread(JSON.stringify(TransactionReferencia),fSuccess, failFunction, null, "", keytransaction);

	}



}

// $scope.reference_deposito();



// fonction para remplacar y la actulizacion
// $scope.UpdateReference=function(){

// 		if(dbSql != null){

// 			var Objreferencia={

// 				referencia:"",
// 				fecha:""
// 			};

// 			var arrayColumns=["*"];
// 			var condition="";
// 			var arrayData = [];

// 			var functionSuccess= function(tx, rs) {

//     	// console.log(rs);

//  // $scope.$apply();
// 	        };
// 	        console.log("Objreferencia",Objreferencia);


//           dbSql.makeInDB('INSERT OR REPLACE INTO referenciaPago (id, ban_fecha, ban_referencia) VALUES (1, "fecha", "referencia");',arrayData,functionSuccess);

// 		}
// 	}

// $scope.UpdateReference();



//validacion de los combos
$scope.Validation_deposite=function(){

  console.log("Bank");
	if(!$scope.model_Bank.Bank || $scope.model_Bank.Bank=="") return false;
	
	if(!$scope.model_Bank.fecha || $scope.model_Bank.fecha=="") return false;
	
	if(!$scope.model_Bank.hora || $scope.model_Bank.hora=="") return false;
	
	if (!$scope.model_Bank.minutos || $scope.model_Bank.minutos == "") return false;

	if(!$scope.model_Bank.sheetbank || $scope.model_Bank.sheetbank=="") return false;
	
	if(!$scope.model_Bank.modePayment || $scope.model_Bank.modePayment=="") return false;
	
	if(!$scope.model_Bank.Monto || $scope.model_Bank.Monto=="") return false;
	
	if(!$scope.model_Bank.Folio || $scope.model_Bank.Folio=="") return false;
	
	if(!$scope.model_Bank.Descripcion || $scope.model_Bank.Descripcion=="") return false;

	return true;

}




    //modal paynet

    $scope.modal_paynet = function() {
		$('#modal_paynet').modal('show').on('hidden.bs.modal', function () {

	    		$rootScope.blockBackkeyDown = false;

		});



	}
	$rootScope.$on("Callmodal_paynet", function(){
      $('#modal_paynet').modal('hide');
    });


    //modal paynet code barre

    $scope.modal_barreCode = function() {
		// $('#code_barre').modal('show');
		$rootScope.blockBackkeyDown = true;
		$rootScope.blockBackkeyDownAccion = 12;

		$('#code_barre').modal('show').on('show.bs.modal', function () {
	    	$rootScope.blockBackkeyDown = false;
				if ((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)) {
					var desactivaBtnPyanet =  document.getElementById('imprimirPaynet');
					desactivaBtnPyanet.style.display = 'block';
				}else{
					try{
						var desactivaBtnPyanet =  document.getElementById('imprimirPaynet');
						desactivaBtnPyanet.style.display = 'none';
					}catch(e){}
				}

		});
	};
	$scope.validarTerminalAzul=function(){
		if((infoService.alias.indexOf('WPOS-3') !== -1) || (infoService.alias.indexOf('msm8916_32') !== -1)){
			return true;
		}
		return false;
	};

	$rootScope.$on("Callmodal_barreCode", function(){
       // $scope.modal_barreCode();
       $('#code_barre').modal('hide');
    });


     //modal Help Bancomer

    $scope.modal_Bancomer = function() {
		$rootScope.blockBackkeyDown = true;
		$rootScope.blockBackkeyDownAccion = 11;
		$('#Help_Bancomer').modal('show').on('hidden.bs.modal', function () {
	    	$rootScope.blockBackkeyDown = false;
		});
	}
	$rootScope.$on("Callmodal_Bancomer", function(){
       // $scope.modal_Bancomer();
       $('#Help_Bancomer').modal('hide');
    });




///Cerrar el Modal de BE






$scope.generate_barcode = function(){
	$("#bcTarget").html("");
	var successGB= function(referencia){
		referencia = referencia.substring(0, referencia.length-1);
		console.log(referencia);
		$("#bcTarget").barcode(referencia,"code128",{barWidth:1, barHeight:60, moduleSize:5,fontSize:15});
		$scope.bardCodeReference = $("#bcTarget").html();
		$scope.refPaynet = referencia;
		if (!$scope.$$phase) $scope.$apply();
	}
	var errorGB = function(error){

      $scope.messageShow("<strong>¡Ups! </strong>" + error);

	}


// alert("hola"+infoService.idTienda)
 payNetVM.getPayNetKey(issuerpaynet,infoService.idTienda,successGB,errorGB)


};




document.addEventListener("deviceready", readyDeposit, false);


function readyDeposit(){



    $(".btn_head").click(function(){
       if($(this).attr("btn")=="false"){
          $(this).attr("btn","true");
          $(".content_"+$(this).attr("numberDiv")).slideUp();
       }else{
          $(this).attr("btn","false");
          $(".content_"+$(this).attr("numberDiv")).slideDown();
       }

    });

  				// setTimeout(function() {
  					$scope.generate_barcode();


  				// }, 1000);

	//Carga de calendarios
	var todayDate = new Date();
	$('.datepicker').datepicker({
		autoclose: true,
		disableTouchKeyboard: true,
		language: "es",
		format: 'dd/mm/yyyy',
		setDate: todayDate
	});
    $('#fechaDeposito').val(todayDate.getDate()+"/"+(todayDate.getMonth()+1)+"/"+todayDate.getFullYear());
};


	/**
	 * Metodo que actualiza los numeros de cuenta al seleccionar un banco
	 * @since 07/02/2017
	 *
	 * Virtual Market S. A. de C.V.
	 */
	$scope.updateNumCuenta = function()
	{
		//Limpiar arreglo de numeros de cuenta
		$scope.sheetbank = [];

		//id_banco seleccionado
		var idBankSelect = $scope.model_Bank.Bank;

		//Recorrer todos los numeros de cuenta existentes en bd
		for(var i = 0; i < $scope.sheetbankAll.length; i++)
		{
			//para filtrar por banco seleccionado y agregar numeros de pago
			if(idBankSelect == $scope.sheetbankAll[i].idBanco){
				$scope.sheetbank.push($scope.sheetbankAll[i]);
			}
		}
	};

	$scope.actualizar_saldo = function()
	{
		navigator.vibrate(50);
		$('#modalLoading').modal('show');
		$( ".download_text" ).html( "Actualizando informacion" );
		var reloadSaldos = function(BE, CO){
			$rootScope.saldoBE = BE;
			$rootScope.saldoCO = CO;
			$scope.bndObteniendoSaldo = false;
			$('#modalLoading').modal('hide');
		}
		$scope.getSaldosService(reloadSaldos);
	}

	/**
	* Funcion para imprimir las referencias en TPV.
	* @since 14/06/2017
	*
	*/
	$scope.imprimirReferenciaTPV = function()
	{
		if($rootScope.isTPV)
		{
			var arrImprimir = [];
			if($scope.objRefeferencia)
			{
				arrImprimir.push("\n");
				arrImprimir.push("Print_Image_Assets:"+$scope.objRefeferencia.urlLogo);//imagen dentro de proyecto
        //arrImprimir.push("Print_Image_Path:<ruta>"); //imagen en menoria de dispositivo

				arrImprimir.push("\n");
				arrImprimir.push("Align_Center");
				arrImprimir.push("Referencia de Pago "+ $scope.objRefeferencia.banco);
				arrImprimir.push("\n\n");

				arrImprimir.push("Align_Left");
				arrImprimir.push("1.- ACUDE A CUALQUIER:");
				arrImprimir.push($scope.objRefeferencia.sucursal);

				arrImprimir.push("\n\n2.- MENCIONA AL CAJERO QUE REALIZARAS UN PAGO DE \n");
				arrImprimir.push($scope.objRefeferencia.descripcion);

				arrImprimir.push("\n\n3.- ");
				arrImprimir.push($scope.objRefeferencia.formaPago);
				arrImprimir.push(!$scope.objRefeferencia.codeBar ? "" : $scope.objRefeferencia.codeBar);
				arrImprimir.push("\n\n4.- ");
				arrImprimir.push($scope.objRefeferencia.altaPago);

				arrImprimir.push("\n\n5.- EN UN PERIODO MAXIMO DE 2 HORAS TU DEPOSITO SERA REFLEJADO EN TU BOLSA ELECTRONICA.");

				arrImprimir.push("\n\n6.- CONSERVA TU COMPROBANTE.");

				arrImprimir.push("\n\nNOTA: REFERENCIA VALIDA PARA UN SOLO DEPOSITO SI QUIERES REALIZAR UN NUEVO DEPOSITO IMPRIME OTRO TICKET.");
				arrImprimir.push("\n\nGRACIAS POR USAR EyPago PARA CUALQUIER DUDA FAVOR DE \nCOMUNICARSE AL \n01 800 180 0180");

				//PluginPuertosTPV.imprimir(arrImprimir);
			}
		}
	};

	/**
	* Formar arreglo con referencia Banorte para imprimir
	*
	*/
	$scope.referenciaBanorte = function()
	{
		//validar el scope para referencia banorte que genera codigo de barras.
		if(infoService.idTienda){
			$scope.objRefeferencia = {};
			$scope.objRefeferencia.urlLogo = "www/img/banorte.png";
			$scope.objRefeferencia.banco = "Banorte";
			$scope.objRefeferencia.sucursal = "Banorte";
			$scope.objRefeferencia.descripcion = "\nCUENTA: 0895462545 \n\nA NOMBRE DE: VM VENTURES SAPI DE CV \n\nNUM REFERENCIA: "+infoService.idTienda;
			$scope.objRefeferencia.formaPago = "REALIZA TU DEPOSITO EN: \nEFECTIVO";
			$scope.objRefeferencia.altaPago = "REPORTA TU DEPOSITO COMO NORMALMENTE LO HACES EN TU TERMINAL";
			$scope.imprimirReferenciaTPV();
		} else {
			 $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
		}
	};

	/**
	* formar objeto con referencia paynet para imprimir.
	*
	*/
	$scope.referenciaPaynet = function()
	{
		//Validar el scope para referencia paynet que genera codigo de barras.
		if( $scope.refPaynet ){
			$scope.objRefeferencia = {};
			$scope.objRefeferencia.urlLogo = "www/img/paynet.png";
			$scope.objRefeferencia.banco = "Bancomer";
			$scope.objRefeferencia.sucursal = "Print_Image_Assets:www/img/mosaico_marcas_tpv.png";
			$scope.objRefeferencia.descripcion = "SERVICIO PAYNET";
			$scope.objRefeferencia.formaPago = "MUESTRA ESTE CODIGO PARA QUE SEA IDENTIFICADA TU REFERENCIA:";
			$scope.objRefeferencia.codeBar = "Bar_Code:"+$scope.refPaynet;
			$scope.objRefeferencia.altaPago = "REALIZA EL PAGO EN EFECTIVO";
			$scope.imprimirReferenciaTPV();
		} else {
			 $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
		}
	};

	/**
	* formar objeto con referencia bancomer para imprimir.
	*
	*/
	$scope.referenciaBancomer = function()
	{
		//Validar el scope para referencia bancomer que genera codigo de barras.
		if( $scope.registroResp ){
			$scope.objRefeferencia = {};
			$scope.objRefeferencia.urlLogo = "www/img/bancomer.png";
			$scope.objRefeferencia.banco = "Bancomer";
			$scope.objRefeferencia.sucursal = "Bancomer";
			$scope.objRefeferencia.descripcion = "CIE: 1260812 \n\nA NOMBRE DE: VM Ventures, SAPI de CV \n\nNUM REFERENCIA: "+$scope.registroResp;
			$scope.objRefeferencia.formaPago = "Realiza tu deposito en efectivo";
			$scope.objRefeferencia.altaPago = "Se descontara la comision bancaria de $9.16 IVA includo de tu bolsa electronica, No necesitas reportar el deposito en la terminal";
			$scope.imprimirReferenciaTPV();
		} else {
			 $scope.messageShow("<strong>¡Ups! </strong> Ocurrio un problema al generar la referencia." );
		}
	};

	/**
	 * Rango de NG-Repeat
	 * @param {*} min 
	 * @param {*} max 
	 * @param {*} step 
	 */
	 $scope.range = function(min, max, step) {
		step = step || 1;
		var input = [];
		for (var i = min; i <= max; i += step) {
			var res = String(i);
			if(i<10){
				res = "0"+i;
			}
			input.push(res);
		}
		return input;
	};

	/**
	 * Funcion para validar hora actual para el combo
	 */
	$scope.loadHourOrMinutes = function(isHora)
	{
		var d = new Date();
		if(isHora){
			n = d.getHours();
		}else{
			n = d.getMinutes();
		}
		res = String(n);
		if(n<10){
			res = "0"+n;
		}
		if(isHora){
			$scope.model_Bank.hora	= res;
		}else{
			$scope.model_Bank.minutos = res;
		}
	}

 });
