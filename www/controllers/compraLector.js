app.controller('compraLector', function($scope, $location, $rootScope, $timeout, $sce){

	$rootScope.direccion = $location.path();

	document.addEventListener("deviceready", academyReady, false);

	$rootScope.backHeader=function(){
	   window.location = "#home";
  }

	function academyReady(){
		menuPrincipal._resetMenu();
		$scope.frameName = 'compraLector';
		$scope.frameUrl = $sce.trustAsResourceUrl('https://virtualmarket.operacionesenlinea.com');
		$timeout(function () { console.log(window.frames.compraLector); }, 1000);
	}
});
