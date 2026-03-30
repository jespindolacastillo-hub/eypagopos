app.controller('barabarasController', function($scope, $location, $rootScope, $timeout, $sce){

	$rootScope.direccion = $location.path();

	document.addEventListener("deviceready", academyReady, false);

	$rootScope.backHeader=function(){
	   window.location = "#home";
  }

	function academyReady(){
		menuPrincipal._resetMenu();
		$scope.frameName = 'barabaras';
		$scope.frameUrl = $sce.trustAsResourceUrl('http://barabaras.com?timestamp='+new Date().getTime());
		$timeout(function () { console.log(window.frames.barabaras); }, 1000);
	}
});
