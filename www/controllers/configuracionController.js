
app.controller('configuracionController', function($scope, $location, $rootScope){
  $rootScope.direccion = $location.path();
 	document.addEventListener("deviceready", bluetoothSelect, false);

  function bluetoothSelect(){
     bluetoothSerial.isEnabled(
      function() {
        bluetoothSerial.list(function(data){
          console.log("data");
          showNamesinList(data);
       }, function(data){
          console.log("failure",data);
      });
    },
    function() {
      bluetoothSerial.showBluetoothSettings(function(data){
        console.log("success",data);
      }, function(error){
        console.log("fail",error);
      });
     }
);

  }


});

function showNamesinList(data){
  if (data.length != 0) {
    for (var i = 0; i < data.length; i++) {
      console.log(data[i].name);
      crealiDom(data[i].name)
    }
  }else{
    openScannerSettings();
  }


}


function crealiDom(data){
  var parent = document.getElementById('listConected');
  var liAttribute = document.createElement("li");
  var t = document.createTextNode(data);

  liAttribute.setAttribute("class","list-group-item");
  liAttribute.setAttribute("onClick","conectDevice('"+data+"')");
  liAttribute.appendChild(t);
  parent.appendChild(liAttribute);
  console.log("agrego");
}

function openScannerSettings(){
  var parent = document.getElementById('listConected');
  var liAttribute = document.createElement("li");
  var buttonAttribute = document.createElement("button");

  liAttribute.setAttribute("class","list-group-item");
  buttonAttribute.setAttribute("onClick",function alert(){openScannerSettings();});
  var t = document.createTextNode("Agregar Escanner");
  buttonAttribute.appendChild(t);
  liAttribute.appendChild(buttonAttribute);
  parent.appendChild(liAttribute);
  console.log("agrego");
  console.log("openSettings Android/IOS");

}
  function conectDevice(name){


     console.log("devicea conectar ",name);
    bluetoothSerial.list(
  		//success
  		function(devices){
  			var devicesLength=devices.length;
          	if(devicesLength==0){
              	//
              	bluetoothStatus=false;
  	        }else{
  	            //Listado a seleccionar
  	            for(var i=0;i<devicesLength;i++){
                  console.log("loop "+devices[i]);
                  console.log(devices[i]);
                  console.log(devices[i].name);
  	            	 //var device=connectBluetooth(devices[i]);

  	            	// 	if(bluetoothName.test(devices[i].name)){
                  //     console.log("si cinecta");
  	            	// }ele{
                  //   console.log("no cinecta");
                  //
                  // }

  	            		if(devices[i].name == name){
                      console.log("devicea conectar igual" );

  	            			$rootScope.connectBluetooth(devices[i]);
  	            	}
  	            }
  	        }
  		},
  		//fail
  		function(){}
  	);
  }
