app.controller('listaController', function($scope, $location, $rootScope, factoryDownload){
	
	//PARA BUSCADOR
	$rootScope.direccion = $location.path();
	$rootScope.$apply();
	
	document.addEventListener("deviceready", listaReady, false);
	
	$scope.listas={};
	
	function listaReady(){
		
		var dev_height = screen.height;
		$("#lista_tabla_container").height(dev_height - 200);
		
        window.addEventListener("orientationchange", function orientationChange(e) {
         var orientation="portrait";
         if(window.orientation == -90 || window.orientation == 90){
	        orientation = "landscape";
         }else{
         }
         
     	}, true);
     	
     	//LISTAS
     	$scope.listas=[];
     	var listasRef = firebase.database().ref("Tiendas/" + idTienda + "/listaCompras");
		listasRef.orderByChild("fecha").once("value", function(snapshot) {
			if(typeof snapshot!="undefined"&&snapshot!=null){
				var listas=snapshot.val();
				var keys=Object.keys(listas);
				for(var i=0;i<keys.length;i++){
					var lista=listas[keys[i]];
					lista.key=keys[i];
					$scope.listas.push(lista);
				}
			}
		});
	}

	$scope.nuevaLista=function(){
		var nombre=$("#nombreNuevaLista").val();
		if(nombre==""){
			alert("El nombre es requerido");
			return;
		}
		
		var dateFormatted=new Date();
		var m = dateFormatted.getMonth();
		m++;
		m = m < 10 ? "0" + m : m;
		var d = dateFormatted.getDate() < 10 ? "0" + dateFormatted.getDate() : dateFormatted.getDate();
		var dateString = dateFormatted.getFullYear() + "-" + m + "-" + d + " "+dateFormatted.getHours()+":"+dateFormatted.getMinutes()+":"+dateFormatted.getSeconds();
		
		var listaNueva={
			nombre: nombre,
			favorito:false,
			fecha: dateString,
			estatus:true,
			producto:[]
		};
		
		var newKey = firebase.database().ref("Tiendas/"+idTienda+"/listaCompras").child('corteCaja').push().key;
		firebase.database().ref("Tiendas/"+idTienda+"/listaCompras/"+newKey).set(true);
		
		listaNueva.idTienda=idTienda;
		listaNueva.producto=[];
		
		firebase.database().ref("/listaCompras/"+newKey).set(listaNueva);
		$scope.listas.push($.extend(true,{},listaNueva));
	};
	
});