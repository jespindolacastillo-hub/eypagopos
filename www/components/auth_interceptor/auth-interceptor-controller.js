app.controller('authInterceptorCtrl', function($scope, $location, close)
{
    $scope.close = function(result) {
 	  close(result, 500); // close, but give 500ms for bootstrap to animate
  };
});