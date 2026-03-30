app.controller('notificacionesController', function($scope, $location, $rootScope){
	$rootScope.direccion = $location.path();
 	document.addEventListener("deviceready", notificacionReady, false);

	function notificacionReady(){
			$scope.ejecutaProcesoModal();
			var objectNotifications = [];
			//firebase.database().ref("Tiendas/"+infoService.idTienda+"/notificaciones").orderByChild("reviewed").once("value",function(data){
			firebase.database().ref("Tiendas/"+infoService.idTienda+"/notificaciones").once("value",function(data){
					console.log(data.val());
					var objects = data;
					//var keys = Object.keys(data.val());



					var keysVistos=[];
					var keysNoVistos=[]
					data.forEach(function(child) {
			            //keys.unshift(child.key) // NOW THE CHILDREN PRINT IN ORDER
			            var v=child.val();
			            if(v.reviewed){
			            	keysVistos.push(child.key);
			            }else{
			            	keysNoVistos.push(child.key);
			            }
			        });

			        var keys=keysVistos.concat(keysNoVistos);

			        //keys=keys.reverse()


					for (var i = 0; i < keys.length; i++) {
						var objectDiff = objects.child(keys[i]).val();
						objectDiff.idNotification = keys[i];
						if(objectDiff)
							objectNotifications.push(objectDiff);
						console.log("asdasd "+i,objectNotifications);
						 if (i == (keys.length-1)) {
 							cargarNotificacionesFireBase(objectNotifications);
							DocumentosCouch.actualizarTablaNotificaciones(DocumentosCouch.notificaciones);
						}
					}
			});
		//DocumentosCouch.actualizarTablaNotificaciones(DocumentosCouch.notificaciones);

		$scope.heightScroll = document.body.scrollHeight-150;
	}

});
