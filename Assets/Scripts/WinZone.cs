using UnityEngine;
using UnityEngine.SceneManagement;

// Put this on the goal platform (needs a non-trigger Collider2D).
[RequireComponent(typeof(Collider2D))]
public class WinZone : MonoBehaviour
{
    [SerializeField] private GameObject winPanel;   // optional UI panel
    private Collider2D platform;
    private bool won;

    private void Awake()
    {
        platform = GetComponent<Collider2D>();
        if (winPanel != null) winPanel.SetActive(false);   // start hidden
    }

    private void OnCollisionEnter2D(Collision2D collision) => Check(collision);
    private void OnCollisionStay2D(Collision2D collision) => Check(collision);

    private void Check(Collision2D collision)
    {
        if (won) return;

        Movement player = collision.collider.GetComponent<Movement>();
        if (player == null) return;

        // Only count it if the player's feet are on top, not touching the side or bottom
        if (collision.collider.bounds.min.y < platform.bounds.max.y - 0.1f) return;

        won = true;
        PlayerSounds sounds = player.GetComponent<PlayerSounds>();
        if (sounds != null) sounds.PlayWin();
        player.enabled = false;
        collision.rigidbody.linearVelocity = Vector2.zero;
        if (winPanel != null) winPanel.SetActive(true);
        Debug.Log("You win!");
    }

    // Hook these up to the panel buttons
    public void PlayAgain()
    {
        SceneManager.LoadScene(SceneManager.GetActiveScene().buildIndex);
    }

    public void QuitGame()
    {
        Application.Quit();
#if UNITY_EDITOR
        UnityEditor.EditorApplication.isPlaying = false;
#endif
    }
}