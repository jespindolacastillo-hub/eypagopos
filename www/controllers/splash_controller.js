app.controller('splashController', function($scope, $location, $rootScope, $log, $timeout){
	$rootScope.direccion = $location.path();

	// $rootScope.inicio = true;

	/*angular.element("#div-splash").css("width", $(window).width());
	angular.element("#div-splash").css("height", $(window).height());
	angular.element("#img-splash").css("height", $(window).height());*/


	$timeout(function() {
		$location.path($rootScope.pathPause);
	}, 3000);
});