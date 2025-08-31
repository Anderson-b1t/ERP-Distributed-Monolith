namespace API_Gateway.Service.IService
{
    public interface IAuthService
    {
        Task<string> Login(string username, string password, string ip);
    }
}
