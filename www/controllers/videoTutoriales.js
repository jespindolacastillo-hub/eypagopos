app.controller('videoTutorialesController', function($scope, $location, $rootScope){
  $rootScope.direccion = "/videoTutoriales";
  $scope.videosRoot = [];
  $rootScope.getCanal = function(modulo){
		firebase.database().ref("configuraciones/canal/").once("value", function(snapshot) {
			if (snapshot.val() != null && snapshot.val() != undefined	&& snapshot.val() != 'undefined') {
					console.log("canal ",snapshot.val() );

          var objectRetos =  Object.keys(snapshot.val());
          objectRetos.forEach(function(item){
            $scope.videosRoot.push(snapshot.child(item).val().media);
          });

          		if (!$scope.$$phase) $scope.$apply();
        console.log("xcontent ",$scope.videosRoot);
			}
		});
	}


  // var dev_height = window.innerHeight;//screen.height;
  // var parent_container_height = dev_height - 60;//135;
  // var h=parent_container_height - 215;
  // $scope.contentHeightVT={
  //   "height":""+h+"px"
  // };
  document.addEventListener("deviceready", videoTutorialesReady, false);


  function videoTutorialesReady(){
     $rootScope.getCanal();
  }

  $rootScope.openYouTube = function(url){
    window.open(url, '_system');
  }



});
