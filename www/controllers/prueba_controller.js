app.controller('pruebaController', function($scope, $location, $rootScope,$http){
	$rootScope.direccion = $location.path();

  $scope.name = "World";

  /*
  $scope.phones = [
    {'name': 'Nexus S',
     'snippet': 'Fast just got faster with Nexus S.', 'age': 1,'imageUrl': 'images/coca.png'},
    {'name': 'Motorola XOOM™ with Wi-Fi',
     'snippet': 'The Next, Next Generation tablet.',
     'age': 2,'imageUrl': 'images/cigarro.png'},
    {'name': 'MOTOROLA XOOM™',
     'snippet': 'The Next, Next Generation tablet.',
     'age': 3,'imageUrl': 'images/lata.png'}
  ];
  */

   
    $http.get('js/phones.json').success(function(data) {

    $scope.phones = data;


     console.log("Tamaño de phones :" + $scope.phones.length);

    });



    $scope.orderProp = 'name';


 
	$rootScope.muestramodal = function(idphone) {

		console.log("Entro muestra modal con IdPhone: " + idphone);

		$('#close-sale2').modal('show');

        $('#pruebava2').text(idphone);		
	
	}



});