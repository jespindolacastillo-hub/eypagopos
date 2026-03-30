
app.controller('depositOxxoController',['$scope','$location','$rootScope','$recursosVM', function($scope, $location, $rootScope,$recursosVM){

$rootScope.direccion = $location.path();
$scope.model_Bank={
	 "Folio":"",
	 "Monto": null
};

//consumir el servicio
$scope.Save_deposito=function(){
    if($scope.Validation_deposite()){
      var failFunction = function(msg){
	         if(msg)
		       $scope.messageShow(msg);
					 $('#modalLoading').modal("hide");
	     };

      var fSuccess=function(TransactionEncripter){

						var sucesstransactionBE=function(objService){
									console.log("respService",objService);

									if(objService.response.error && objService.response.error != "false"){
											failFunction("¡Error "+objService.response.idError+"! "+objService.response.msg);
									}else{
										$('#modalLoading').modal("hide");
											Plugin_Alert.showAlert("¡Transacción exitosa!","Tu id de depósito : "+objService.response.msg,"true");
											$scope.model_Bank={
												 "Folio":"",
												 "Monto":null
											};
											if (!$scope.$$phase) $scope.$apply();
									}//fin fSuccessD

						};//fin sucesstransaRefere...

						var requestBE = {"request":
												{
												 "transaccion" : TransactionEncripter,
												 "@xmlns": "http://xml.netbeans.org/schema/entryRecargaBolsaElectronica"
												}
										};
						console.log("requestBE",requestBE);

						servicioGeneralEntryPoint(urlrecargaBolsaElectronica,JSON.stringify(requestBE),sucesstransactionBE,failFunction);
			};
          $('#modalLoading').modal("show");
					var date = $recursosVM.formatDatetoString(new Date(),'yyyy-mm-dd');
					var time= $recursosVM.formatDatetoString(new Date(),'hh:mm:ss');
					var cont = {
							"folio": $scope.model_Bank.Folio, //folio bancario
							"cuenta" : 11, //id de cuenta deposito
							"monto": $scope.model_Bank.Monto,
							"fecha": date,
							"hora": time,
							"sucursal":"OXXO"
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

	     encriptarThread(JSON.stringify(Transaction),fSuccess, failFunction, null, "", keytransaction);

   }  else{
			$scope.messageShow(" <strong>¡Ups!</strong> Es necesario llenar todos los campos.");
	  }
};

//validacion de los combos
$scope.Validation_deposite=function(){

	if(!$scope.model_Bank.Folio || String($scope.model_Bank.Folio).length == 0) return false;

	if(!$scope.model_Bank.Monto || $scope.model_Bank.Monto <= 0) return false;

	 return true;

};

}]);
