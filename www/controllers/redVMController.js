app.controller('redVMController', function($scope, $location, $rootScope, $sce){
	
	$rootScope.direccion = $location.path();

	/**
	 * Habilita la rotación únicamente en dispositivos ios.
	 * Return true para habilitar o Return false para deshabilitar.
	 */
	window.shouldRotateToOrientation = function(degrees) {
 		return true;
	}

	//Hide Sidebar
	$(".sidebar-right").removeClass("sidebar-open");

	document.addEventListener("deviceready", academyReady, false);


	function academyReady(){
		// http://developerredvm.vmtechmex.net
		// http://redvm.vmtechmex.net
		var getURL = urlSocialEngine+"/index.php";
			console.log("antes del query", urlSocialEngine+"/macarios.php?tienda="+infoService.idTienda+"&password="+infoService.pn+"&nombreT");
		if(dbSql != null){
			var arrayColumns=["*"];
			var condition="openSession = ?";
			var arrayData = [true];
			var functionSuccess= function(tx, rs) {
	            if(rs.rows.length>0){
	            	console.log("functionSuccess Tienda");	            	
					var iframe = document.getElementById("iframeAprendiendo");
					 // origen=0 tpv 
					 // origen=1 appD00
					var fSuccess = function(dataEncripter){					
						iframe.src = urlSocialEngine+"/macarios.php?tienda="+infoService.idTienda+"&password="+rs.rows.item(0).socialPass+"&nombreT="+encodeURIComponent(dataEncripter)+"&origen=1";
						console.log("iframe.src",iframe.src);
					}; // fin function Succes encripted
					var failFunction = function(){
						iframe.src = urlSocialEngine+"/macarios.php?tienda="+infoService.idTienda+"&password="+infoService.pn+"&nombreT="+encodeURIComponent("SIN DATOS DE LA TIENDA")+"&origen=1";
					};
					desencriptarThread(rs.rows.item(0).establecimiento,fSuccess, failFunction);
	            }
	        };
			dbSql.selectRows("tb_tiendas_usuario", arrayColumns, condition, arrayData, functionSuccess);
		}     		
	}	
});