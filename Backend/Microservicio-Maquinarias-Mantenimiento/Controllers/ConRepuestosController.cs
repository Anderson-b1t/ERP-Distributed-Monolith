using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    public class ConRepuestosController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}
