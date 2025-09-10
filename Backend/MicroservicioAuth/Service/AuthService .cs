using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service.IService;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MicroservicioAuth.Service
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _repository;
        private readonly IConfiguration _config;

        public AuthService(IAuthRepository repository, IConfiguration config)
        {
            _repository = repository;
            _config = config;
        }

        public Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            return _repository.AuthenticateAsync(dto);
        }


    }
}